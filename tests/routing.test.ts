import {test} from 'node:test';import assert from 'node:assert/strict';
import {localizePath,parsePublicPath,TR_TOOL_SLUGS} from '../src/lib/i18n/routing';

test('Turkish password tools have Turkish public slugs that round-trip',()=>{
 for(const [id,slug] of Object.entries(TR_TOOL_SLUGS)){
  assert.equal(localizePath(`/araclar/${id}`,'tr'),`/araclar/${slug}`);
  assert.deepEqual(parsePublicPath(`/araclar/${slug}`),{lang:'tr',path:`/araclar/${id}`});
  // English keeps the tool id.
  assert.equal(localizePath(`/araclar/${id}`,'en'),`/en/tools/${id}`);
  assert.deepEqual(parsePublicPath(`/en/tools/${id}`),{lang:'en',path:`/araclar/${id}`});
  // The old Turkish URL is not canonical, so the proxy redirects it to the slug.
  const old=parsePublicPath(`/araclar/${id}`);
  assert.notEqual(localizePath(old.path,old.lang),`/araclar/${id}`);
 }
 assert.equal(new Set(Object.values(TR_TOOL_SLUGS)).size,Object.keys(TR_TOOL_SLUGS).length);
});

test('other paths are unchanged',()=>{
 for(const path of ['/','/araclar','/araclar/bcrypt-generator','/toplu-parola','/hash/sha-256','/araclar/strength-checker/extra']){
  assert.equal(localizePath(path,'tr'),path);
  assert.deepEqual(parsePublicPath(path),{lang:'tr',path});
 }
});
