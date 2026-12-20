export const detail={type:'Portátil',brand:'Marca',model:'Modelo',serial:'privada',location:'Aula 1'}
export const add=async (a,code='PC-01')=>(await a('equipment',{...detail,code},201)).id
