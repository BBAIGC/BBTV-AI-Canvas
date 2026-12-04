import { pathToFileURL } from 'node:url';

const repository = 'BBAIGC/BBTV-AI-Canvas';
const feed = 'https://bbtv.ainivox.cn/support/api/public/release-notes-sync';
const start = '<!-- bbtv-release-notes:start -->';
const end = '<!-- bbtv-release-notes:end -->';
const versionPattern = /^\d+\.\d+\.\d+$/;

function validLine(text, maxLength) {
  return typeof text === 'string' && text.length <= maxLength && !/[\u0000-\u001f\u007f]|<!--|-->/.test(text);
}

function validate(note) {
  if (!versionPattern.test(note.version) || !Number.isSafeInteger(note.revision) || note.revision < 1 ||
      !validLine(note.title,100) || !Array.isArray(note.items) || !note.items.length || note.items.length > 100 ||
      !note.items.every(s => validLine(s,1200) && s.trim())) throw Error('Invalid published record');
}

export function mergeNotes(body, note, original = '') {
  validate(note);
  const markers = [start, end].map(marker=>body.split(marker).length-1);
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  const block = [start, ...(note.title ? ['## '+note.title,''] : []), ...note.items.map(item=>'- '+item), end].join(eol);
  if(markers.some(Boolean)){
    const markerLine = marker => new RegExp('^'+marker+'\\r?$','m').test(body);
    if(markers.some(n=>n!==1) || !markerLine(start) || !markerLine(end) || body.indexOf(end)<body.indexOf(start)) {
      throw Error('Invalid release-note boundaries');
    }
    return body.slice(0,body.indexOf(start))+block+body.slice(body.indexOf(end)+end.length);
  }

  // Migrate exact release-note bullets only. Download and installation sections stay outside the managed block.
  const split = value => value.split(/\r?\n/);
  const known = new Set();
  const protectedHeading = /^#{1,6}\s.*(?:下载|安装(?:方式|说明|步骤)|校验|Download|Installation|Checksums?)/i;
  let protectedSection=false;
  for(const line of split(original)){
    if(/^#{1,6}\s/.test(line)) protectedSection=protectedHeading.test(line);
    if(!protectedSection && line.startsWith('- ') && !/https?:\/\/|sha-?256/i.test(line)) known.add(line);
  }
  const lines=split(body);
  // Some releases prepend hotfix bullets ahead of the version heading.
  const heading=lines.findIndex(line=>line.trim()==='# BBTV '+note.version);
  if(heading>0 && lines.slice(0,heading).every(line=>!line || note.items.includes(line.slice(2)) && line.startsWith('- '))){
    for(const line of lines.slice(0,heading)) if(line.startsWith('- ')&&!/https?:\/\/|sha-?256/i.test(line))known.add(line);
  }
  let inserted=false;
  protectedSection=false;
  const result=[];
  for(const line of lines){
    if(/^#{1,6}\s/.test(line)) protectedSection=protectedHeading.test(line);
    if(!protectedSection && known.has(line)){
      if(!inserted){result.push(block);inserted=true;}
    }else result.push(line);
  }
  if(!inserted)return block+(body?eol+eol+body:'');
  return result.join(eol);
}

async function releases(allConfirmed){
  const r=await fetch(feed+(allConfirmed?'':'?pending=github'),{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('Public release feed returned '+r.status);
  const {releases}=await r.json();
  if(!Array.isArray(releases)||releases.length>100)throw Error('Invalid public release feed');
  return allConfirmed ? releases : releases.filter(row=>row.githubPending===true);
}

async function github(path,options={}){
  const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+process.env.GITHUB_TOKEN,
    'X-GitHub-Api-Version':'2022-11-28',...options.headers};
  const r=await fetch('https://api.github.com/repos/'+repository+'/'+path,
    {...options,headers,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(r.status===404 && !options.method)return null;
  if(!r.ok)throw Error('GitHub '+(options.method || 'GET')+' returned '+r.status);
  return {data:await r.json(),etag:r.headers.get('etag')};
}

async function markdown(path, ref='main'){
  const response=await github('contents/'+path+'?ref='+encodeURIComponent(ref));
  if(!response)return null;
  const file=response.data;
  if(file.type!=='file'||file.path!==path||file.encoding!=='base64'||typeof file.content!=='string'||!/^[0-9a-f]{40}$/.test(file.sha))throw Error('Unexpected Markdown file in repository');
  return {sha:file.sha, text:new TextDecoder('utf-8',{fatal:true}).decode(Buffer.from(file.content,'base64'))};
}

async function legacyMarkdown(path,tag){
  // If a prior run updated the file but failed before PATCH, recover its original list from the first migration commit's parent.
  for(let page=1;;page++){
    const history=await github('commits?sha=main&path='+encodeURIComponent(path)+'&per_page=100&page='+page);
    const first=history?.data.find(row=>row.commit.message==='Migrate release notes for '+tag);
    if(first && /^[0-9a-f]{40}$/.test(first.parents?.[0]?.sha))return (await markdown(path,first.parents[0].sha))?.text || '';
    if(!history || history.data.length<100)break;
  }
  return (await markdown(path,tag))?.text || '';
}

export async function update(note, allConfirmed=false){
  validate(note);
  const tag='v'+note.version;
  const fetchRelease=()=>github('releases/tags/'+tag);
  const release=await fetchRelease();
  if(!release){console.log(tag+' has no release; leaving it pending');return;}
  if(release.data.tag_name!==tag||release.data.draft||release.data.prerelease||!Number.isSafeInteger(release.data.id))throw Error('Not a public release for '+tag);
  const path='release-notes/'+note.version+'.md';
  const file=await markdown(path);
  const body=release.data.body||'';
  const original=file?.text.includes(start) && !body.includes(start) ? await legacyMarkdown(path,tag) : file?.text || '';
  const updated=mergeNotes(body,note,original);
  const stillCurrent=async()=>{
    const latest=(await releases(allConfirmed)).find(item=>item.version===note.version);
    return latest && latest.revision===note.revision && latest.title===note.title && JSON.stringify(latest.items)===JSON.stringify(note.items);
  };
  if(file){
    const updatedFile=mergeNotes(file.text,note,file.text);
    if(updatedFile!==file.text){
      if(!await stillCurrent())throw Error('Confirmed revision changed before Markdown update');
      const message=(file.text.includes(start)?'Sync':'Migrate')+' release notes for '+tag;
      await github('contents/'+path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        message,branch:'main',sha:file.sha,content:Buffer.from(updatedFile,'utf8').toString('base64')
      })});
      if((await markdown(path))?.text!==updatedFile)throw Error('Markdown verification failed');
    }
  }
  if(updated===body){console.log(tag+' release body already matches');return;}
  if(!await stillCurrent())throw Error('Confirmed revision changed before release update');
  const fresh=await fetchRelease();
  if(!fresh || fresh.data.id!==release.data.id || fresh.data.tag_name!==tag || fresh.data.draft || fresh.data.prerelease || (fresh.data.body||'')!==body)throw Error('Release changed during synchronization');
  const headers = {'Content-Type':'application/json'};
  // If-Match uses strong comparison. GitHub normally supplies a weak validator for a release.
  if (fresh.etag?.startsWith('"')) headers['If-Match'] = fresh.etag;
  await github('releases/'+fresh.data.id,{method:'PATCH',headers,body:JSON.stringify({body:updated})});
  const verified=await fetchRelease();
  if(!verified||verified.data.body!==updated)throw Error('Release verification failed');
  console.log(tag+' synchronized, revision '+note.revision);
}

async function main(){
  if(process.env.GITHUB_REPOSITORY!==repository || process.env.GITHUB_REF!=='refs/heads/main' || !process.env.GITHUB_TOKEN)throw Error('Expected release repository job on main');
  let failed=false;
  const allConfirmed=process.env.GITHUB_EVENT_NAME==='workflow_dispatch';
  for(const item of await releases(allConfirmed)){
    try{await update(item,allConfirmed);}catch(e){failed=true;console.error('Release sync failed: '+e.message);}
  }
  if(failed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
