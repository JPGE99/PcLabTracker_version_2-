import {event,stamp} from './time.js'

export function beginService(db,req,equipment,note){
 const id=db.prepare('INSERT INTO maintenance(equipment,description,started) VALUES(?,?,?)').run(equipment,note,stamp()).lastInsertRowid
 event(db,req,equipment,'Incidencia',id,note)
}
