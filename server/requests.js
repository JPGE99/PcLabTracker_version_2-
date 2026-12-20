import {atomic} from './db.js'
import {body,circulation,found,requireThat,roles,string,validState} from './core.js'
import {civil,event,plus,stamp,today} from './time.js'

export function submit(db,req){
 return atomic(db,()=>{
 const data=body(req,'equipment','reason','expected')
 const equipment=string(data.equipment,36),expected=civil(data.expected),date=today()
 requireThat(expected>=date&&expected<=plus(date,6),400,'Elige una fecha entre hoy y los siguientes seis días.')
 const item=found(db.prepare('SELECT available FROM catalog WHERE id=? AND retired=0').get(equipment))
 validState(item.available)
 const id=db.prepare('INSERT INTO requests(equipment,user,reason,expected,created) VALUES(?,?,?,?,?)').run(equipment,req.user.id,string(data.reason,500),expected,stamp()).lastInsertRowid
 event(db,req,equipment,'Solicitud',id)
 return {id}
 })
}
export function change(db,req,r,status){
 db.prepare('UPDATE requests SET status=? WHERE id=?').run(status,r.id)
 event(db,req,r.equipment,'Solicitud '+status,r.id)
}
export function requests(api,db){
 api.post('/requests',roles('solicitante'),(req,res)=>res.status(201).json(submit(db,req)))
 api.get('/requests',circulation,(req,res)=>{
 const admin=req.user.role==='admin'
 res.json(db.prepare(`SELECT r.id,r.expected,r.created,r.status,r.reason,e.type,e.brand,e.model,e.location${admin?',u.username,e.code':''}
 FROM requests r JOIN equipment e ON e.id=r.equipment JOIN users u ON u.id=r.user
 WHERE ? OR r.user=? ORDER BY r.id DESC`).all(Number(admin),req.user.id))
 })
 api.post('/requests/:id/cancel',roles('solicitante'),(req,res)=>{
 body(req)
 atomic(db,()=>{
 const r=found(db.prepare('SELECT * FROM requests WHERE id=? AND user=?').get(req.params.id,req.user.id))
 validState(r.status==='pendiente')
 change(db,req,r,'cancelada')
 })
 res.json({ok:true})
 })
}
