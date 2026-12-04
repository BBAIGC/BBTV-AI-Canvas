import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const repository = 'BBAIGC/BBTV-AI-Canvas';
const feed = 'https://bbtv.ainivox.cn/support/api/public/release-notes-sync?pending=github';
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

async function pending(){
  const r=await fetch(feed,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('Public release feed returned '+r.status);
  const {releases}=await r.json();
  if(!Array.isArray(releases)||releases.length>100)throw Error('Invalid public release feed');
  return releases.filter(row=>row.githubPending===true);
}

async function github(path,options={}){
  const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+process.env.GITHUB_TOKEN,
    'X-GitHub-Api-Version':'2022-11-28',...options.headers};
  const r=await fetch('https://api.github.com/repos/'+repository+'/releases/'+path,
    {...options,headers,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(r.status===404 && !options.method)return null;
  if(!r.ok)throw Error('GitHub '+(options.method || 'GET')+' returned '+r.status);
  return {data:await r.json(),etag:r.headers.get('etag')};
}

async function update(note){
  validate(note);
  const tag='v'+note.version;
  const fetchRelease=()=>github('tags/'+tag);
  const release=await fetchRelease();
  if(!release){console.log(tag+' has no release; leaving it pending');return;}
  if(release.data.tag_name!==tag||release.data.draft||release.data.prerelease||!Number.isSafeInteger(release.data.id))throw Error('Not a public release for '+tag);
  let original='';
  try{original=await readFile('release-notes/'+note.version+'.md','utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
  const body=release.data.body||'';
  const updated=mergeNotes(body,note,original);
  if(updated===body){console.log(tag+' already matches');return;}
  const latest=(await pending()).find(item=>item.version===note.version);
  if(!latest || latest.revision!==note.revision || latest.title!==note.title || JSON.stringify(latest.items)!==JSON.stringify(note.items)){
    console.log(tag+' changed before update; leaving the new revision for the next run');return;
  }
  const fresh=await fetchRelease();
  if(!fresh || fresh.data.id!==release.data.id || fresh.data.tag_name!==tag || fresh.data.draft || fresh.data.prerelease || (fresh.data.body||'')!==body)throw Error('Release changed during synchronization');
  const headers = {'Content-Type':'application/json'};
  // If-Match uses strong comparison. GitHub normally supplies a weak validator for a release.
  if (fresh.etag?.startsWith('"')) headers['If-Match'] = fresh.etag;
  await github(String(fresh.data.id),{method:'PATCH',headers,body:JSON.stringify({body:updated})});
  const verified=await fetchRelease();
  if(!verified||verified.data.body!==updated)throw Error('Release verification failed');
  console.log(tag+' synchronized, revision '+note.revision);
}

async function main(){
  if(process.env.GITHUB_REPOSITORY!==repository || process.env.GITHUB_REF!=='refs/heads/main' || !process.env.GITHUB_TOKEN)throw Error('Expected release repository job on main');
  let failed=false;
  for(const item of await pending()){
    try{await update(item);}catch(e){failed=true;console.error('Release sync failed: '+e.message);}
  }
  if(failed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
