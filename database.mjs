import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(':memory:')
db.exec('CREATE TABLE profile (document TEXT NOT NULL)')
db.prepare('INSERT INTO profile VALUES (?)').run(readFileSync(new URL('./sample.json',import.meta.url),'utf8'))
export function profile(){return JSON.parse(db.prepare('SELECT document FROM profile').get().document)}
export function aliases(){return Object.fromEntries(profile().Projects.items.map(p=>[p.slug,[p.title,p.slug]]))}
export function enquiry(){return true}
export function originalResume(){return null}