const names={web:'Frontend',api:'API',db:'PostgreSQL',cache:'Redis'}
function generate(p){
 const keys=Object.keys(names).filter(k=>p[k])
 if(!keys.length)throw Error('Select a service first.')
 if(!Number.isInteger(p.replicas)||p.replicas<1||p.replicas>5)throw Error('Choose 1–5 replicas.')
 const clean={web:!!p.web,api:!!p.api,db:!!p.db,cache:!!p.cache,replicas:p.api?p.replicas:1}
 const edges=[['web','api'],['api','db'],['api','cache']].filter(([a,b])=>p[a]&&p[b])
 const mermaid=['flowchart LR',...keys.map(k=>'  '+k+'["'+names[k]+(k==='api'?' x '+p.replicas:'')+'"]'),...edges.map(([a,b])=>'  '+a+' --> '+b)].join('\n')
 const services={}
 if(p.web)services.web={image:'nginx:alpine',ports:['127.0.0.1:8080:80']}
 if(p.api)services.api={image:'traefik/whoami:v1.10',deploy:{replicas:p.replicas},...(p.db||p.cache?{depends_on:keys.filter(k=>['db','cache'].includes(k))}:{})}
 if(p.db)services.db={image:'postgres:16-alpine',environment:{POSTGRES_PASSWORD:'${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}'},volumes:['pgdata:/var/lib/postgresql/data']}
 if(p.cache)services.cache={image:'redis:7-alpine'}
 const tf=['provider "aws" {','  region = "ap-south-1"','}','','resource "aws_vpc" "main" {','  cidr_block = "10.42.0.0/16"','}',...keys.flatMap(k=>['','resource "aws_subnet" "'+k+'" {','  vpc_id = aws_vpc.main.id','  cidr_block = "10.42.'+Object.keys(names).indexOf(k)+'.0/24"','  map_public_ip_on_launch = false','  tags = { Name = "sketchops-'+k+'" }','}'])].join('\n')
 return {'plan.json':JSON.stringify(clean,null,2),'diagram.mmd':mermaid+'\n','compose.yaml':JSON.stringify({services,...(p.db?{volumes:{pgdata:{}}}:{})},null,2),'main.tf':tf+'\n','README.txt':'Reopen this plan by pasting plan.json into SketchOps. View diagram.mmd with Mermaid.\n\nStarter only. Nginx and whoami are placeholders. Replace them with your images and configure routing and credentials. Set POSTGRES_PASSWORD if using PostgreSQL. Run docker compose config before docker compose up. Terraform creates a VPC and private subnets only, no workloads. Run terraform init and terraform validate before review. No resources have been deployed.'}
}
function zip(files){
 const bytes=[],central=[],encode=s=>new TextEncoder().encode(s)
 function push(a,...nums){for(const n of nums)a.push(n&255,n>>>8&255)}
 for(const [key,value] of Object.entries(files)){
 const name=encode(key),data=encode(value),pos=bytes.length
 let crc=-1
 for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 crc=~crc
 const fields=[20,0,0,0,33,crc,crc>>>16,data.length,0,data.length,0,name.length,0]
 push(bytes,0x4b50,0x0403,...fields);bytes.push(...name,...data)
 push(central,0x4b50,0x0201,20,...fields,0,0,0,0,0,pos,0);central.push(...name)
 }
 const offset=bytes.length,n=Object.keys(files).length
 bytes.push(...central);push(bytes,0x4b50,0x0605,0,0,n,n,central.length,0,offset,0,0)
 return new Uint8Array(bytes)
}
if(typeof module!=='undefined')module.exports={generate,zip}
