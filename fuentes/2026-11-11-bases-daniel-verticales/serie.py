#!/usr/bin/env python3
"""Serie de 5 Shorts de "Daniel: una noche entre leones" (2 capítulos del largo por Short, 1:45–2:20).
Cada Short abre con un GANCHO: la frase más fuerte del propio tramo (ya narrada por Salvatore en el largo), que después no se repite.
Uso: serie.py <carpeta_salida>  ->  <id>.voz.wav y <id>.json por Short (para render_v.py, musica_short.py y mezclar_v.sh)"""
import json, subprocess, sys, os, re, numpy as np, wave
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..','..'); OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
D=json.load(open(os.path.join(ROOT,'fuentes','2026-11-11-bases-largo-daniel-leones','data.json')))
SR=44100; TEMPO=1.06; GAP=0.30
def dec(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
VOZ=dec(os.path.join(ROOT,'insumos-voz','2026-11-11-bases-largo-daniel-leones','voz-final.mp3'))
def syl(w): return max(1,len(re.findall(r'[aeiouáéíóúü]+',re.sub(r'[^a-záéíóúüñ]','',w.lower()))))
def fade(x,n=400):
    x=x.copy(); n=min(n,len(x)//2); r=np.linspace(0,1,n,dtype=np.float32); x[:n]*=r; x[-n:]*=r[::-1]; return x
CTA={'cta2':[('La historia completa está en YouTube,',0.0,2.17),('en el canal Bases Bíblicas.',2.55,4.83)],
     'cta3':[('¿Qué pasó esa noche?',0.0,1.38),('Mirá el final en YouTube,',2.06,3.40),('en el canal Bases Bíblicas.',3.66,5.74)]}
# Planos por frase: (bloque, frase) -> [vista, ...] ; cada vista: {'a':..,'b':..,'z':..,'fx':{..},'o':desfase}
N='night'; A='dawn'
P={
(2,0):[{'a':'V_dan','z':.08}],(2,1):[{'a':'C_city','z':-.1}],(2,2):[{'a':'K_old','b':'K_young'}],(2,3):[{'a':'P_man','z':.1,'fx':{'flick':.04}}],
(2,4):[{'a':'T_king','z':.12,'fx':{'flick':.04}}],(2,5):[{'a':'C_off','z':.1}],(2,6):[{'a':'C_one','z':.12}],(2,7):[{'a':'C_king','z':.1}],
(2,8):[{'a':'V_up','z':.12}],(2,9):[{'a':'V_dan','z':.1}],(2,10):[{'a':'P_lamp','z':.12,'fx':{'flick':.05}}],(2,11):[{'a':'C_king','z':.14}],
(2,12):[{'a':'C_city','z':.1},{'o':5.2,'a':'V_win','b':'V_up'}],(2,13):[{'a':'S_offR','z':.12,'fx':{'dark':.15}}],
(3,0):[{'a':'V_off','z':.1,'fx':{'dark':.1}}],(3,1):[{'a':'O_scroll','z':.1}],(3,2):[{'a':'O_off','z':.08}],(3,3):[{'a':'P_lamp','z':.1,'fx':{'flick':.05}}],
(3,4):[{'a':'S_offR','z':.12}],(3,5):[{'a':'V_up','z':.12}],(3,6):[{'a':'V_dan','z':.08}],(3,7):[{'a':'O_off','z':.12,'fx':{'dark':.15}}],
(3,8):[{'a':'O_scroll','z':.12}],(3,9):[{'a':'V_win','b':'V_up'}],(3,10):[{'a':'K_old','z':.1,'fx':{'dark':.15}}],(3,11):[{'a':'K_young','z':.1,'fx':{'dark':.1}}],
(3,12):[{'a':'S_offR','z':.12,'fx':{'dark':.15}}],(3,13):[{'a':'V_off','b':'V_dan'}],
(4,0):[{'a':'O_off','z':.1}],(4,1):[{'a':'O_scroll','z':.12}],(4,2):[{'a':'T_king','z':.12,'fx':{'flick':.04}}],(4,3):[{'a':'O_lions','z':.14},{'o':2.0,'a':'L_lionR','z':.1,'fx':{'dark':.2}}],
(4,4):[{'a':'T_wide','z':.1,'fx':{'dust':.5}}],(4,5):[{'a':'S_face','z':.1}],(4,6):[{'a':'S_seal','z':.2}],(4,7):[{'a':'S_seal','z':-.12,'fx':{'bw':.3,'dark':.1}}],
(4,8):[{'a':'S_king','z':.08},{'o':3.4,'a':'S_offR','z':.1}],(4,9):[{'a':'O_king','z':.1}],(4,10):[{'a':'V_up','z':.12,'fx':{'dark':.15}}],
(4,11):[{'a':'O_off','z':.1,'fx':{'dark':.12}}],(4,12):[{'a':'V_off','z':.1,'fx':{'dark':.15}}],(4,13):[{'a':'V_dan','z':.1,'fx':{'rays':'V','rs':.25}}],
(5,0):[{'a':'P_man','z':.1,'fx':{'flick':.04}}],(5,1):[{'a':'K_sold','z':.1}],(5,2):[{'a':'C_off','z':.1}],(5,3):[{'a':'O_scroll','z':.1}],
(5,4):[{'a':'V_dan','z':.08},{'o':4.4,'a':'V_win','z':.1,'fx':{'rays':'V','rs':.3}},{'o':8.8,'a':'V_up','z':.12}],(5,5):[{'a':'P_lamp','z':.1,'fx':{'flick':.05}}],
(5,6):[{'a':'V_up','z':-.1}],(5,7):[{'a':'V_win','z':.1}],(5,8):[{'a':'P_man','z':-.1,'fx':{'flick':.04}}],(5,9):[{'a':'O_lions','z':.14}],
(5,10):[{'a':'C_off','z':.1},{'o':3.3,'a':'V_dan','z':.1}],(5,11):[{'a':'V_up','z':.16,'fx':{'rays':'V','rs':.35,'dust':.6}}],(5,12):[{'a':'V_win','z':.12}],(5,13):[{'a':'V_dan','z':.1,'fx':{'rays':'V','rs':.4,'dust':.6}}],
(6,0):[{'a':'V_off','z':.1,'fx':{'dark':.2}}],(6,1):[{'a':'V_dan','z':.08}],(6,2):[{'a':'V_off','b':'V_up'}],(6,3):[{'a':'V_win','z':.1}],
(6,4):[{'a':'O_off','z':.08}],(6,5):[{'a':'O_king','z':.1}],(6,6):[{'a':'O_scroll','z':.12},{'o':3.2,'a':'O_off','z':.1,'fx':{'dark':.1}}],(6,7):[{'a':'O_lions','z':.14}],
(6,8):[{'a':'S_face','z':.12,'fx':{'dark':.1}}],(6,9):[{'a':'C_one','z':.1}],(6,10):[{'a':'C_king','z':.08}],(6,11):[{'a':'S_seal','z':-.12,'fx':{'dark':.15}}],
(6,12):[{'a':'K_young','z':.08},{'o':2.4,'a':'T_king','z':.08,'fx':{'tint':'dusk'}}],(6,13):[{'a':'O_off','z':.1,'fx':{'dark':.12}}],(6,14):[{'a':'S_king','z':.08,'fx':{'dark':.2}}],
(6,15):[{'a':'M_wide','z':.1,'fx':{'dark':.3,'rays':'M','rs':.3,'dust':1}}],
(7,0):[{'a':'T_king','z':.12,'fx':{'flick':.05,'dark':.1}}],(7,1):[{'a':'O_lions','z':.14},{'o':1.7,'a':'M_fig','z':.08,'fx':{'dark':.25,'rays':'M','rs':.3,'dust':1}}],
(7,2):[{'a':'K_sold','z':.1,'fx':{'dark':.15}}],(7,3):[{'a':'V_up','z':.1},{'o':3.2,'a':'O_off','z':.1,'fx':{'dark':.15}}],(7,4):[{'a':'S_face','z':.1}],
(7,5):[{'a':'O_king','z':.1}],(7,6):[{'a':'C_king','z':.1,'fx':{'dark':.1}}],(7,7):[{'a':'L_hole','b':'L_dan','fx':{'rays':'L','rs':.45,'dust':1}}],
(7,8):[{'a':'L_dan','z':.05,'fx':{'close':1}}],(7,9):[{'a':'S_seal','z':.14,'fx':{'tint':N}},{'o':3.3,'a':'S_offR','z':.1,'fx':{'tint':N}}],
(7,10):[{'a':'M_pack','z':.06,'fx':{'dark':.8}}],(7,11):[{'a':'M_pack','z':.1,'fx':{'dark':.6}}],(7,12):[{'a':'L_close','z':.12,'fx':{'dark':[.6,.1],'rays':'L','rs':[.1,.45],'dust':1}}],
(8,0):[{'a':'T_king','z':.1,'fx':{'tint':N,'flick':.05}}],(8,1):[{'a':'S_face','z':.1,'fx':{'tint':N,'flick':.05}}],
(8,2):[{'a':'K_table','z':.1,'fx':{'tint':N}},{'o':4.3,'a':'P_lamp','z':.12,'fx':{'flick':.06}}],(8,3):[{'a':'L_dan','z':.06,'fx':{'dark':.5}},{'o':2.2,'a':'O_king','z':.1,'fx':{'tint':N}}],
(8,4):[{'a':'S_king','z':.08,'fx':{'bw':.7,'dark':.25}}],(8,5):[{'a':'M_wide','z':.06,'fx':{'dark':.65}}],(8,6):[{'a':'S_face','z':.12,'fx':{'tint':N}}],
(8,7):[{'a':'L_dan','z':.1,'fx':{'dark':.25,'rays':'L','rs':.25,'dust':1}}],(8,8):[{'a':'L_hole','z':.1,'fx':{'dark':.2,'rays':'L','rs':.3,'dust':1}}],
(8,9):[{'a':'L_close','z':.1,'fx':{'rays':'L','rs':[.4,.8],'dust':1}}],(8,10):[{'a':'L_lionL2','z':.08}],(8,11):[{'a':'L_dan','z':.1,'fx':{'rays':'L','rs':.4}}],
(9,0):[{'a':'T_king','z':.1,'fx':{'tint':A}},{'o':2.8,'a':'L_hole','z':.1,'fx':{'rays':'L','rs':.4}}],(9,1):[{'a':'M_wide','z':.06,'fx':{'dark':.35}}],
(9,2):[{'a':'O_king','z':.1,'fx':{'tint':A}}],(9,3):[{'a':'S_face','z':.1,'fx':{'tint':A}}],(9,4):[{'a':'M_fig','z':.1,'fx':{'dark':.35,'rays':'M','rs':.3,'dust':1}}],
(9,5):[{'a':'L_hole','z':.12,'fx':{'rays':'L','rs':.5,'dust':1}}],(9,6):[{'a':'L_close','z':.16,'fx':{'rays':'L','rs':.6,'dust':1}}],
(9,7):[{'a':'L_dan','z':.08,'fx':{'rays':'L','rs':.5,'dust':1}}],(9,8):[{'a':'L_close','z':.1,'fx':{'rays':'L','rs':.5}}],(9,9):[{'a':'L_dan','z':.1,'fx':{'rays':'L','rs':.6,'dust':1}}],
(9,10):[{'a':'L_lionR','z':.1}],(9,11):[{'a':'L_lionL2','b':'L_dan','fx':{'rays':'L','rs':.4}}],(9,12):[{'a':'M_fig','z':.1,'fx':{'rays':'M','rs':.55,'dust':1}}],
(9,13):[{'a':'L_dan','z':-.08,'fx':{'rays':'L','rs':.5,'dust':1}}],(9,14):[{'a':'S_seal','z':.1,'fx':{'dark':.3,'bw':.5}}],(9,15):[{'a':'M_pack','z':.06,'fx':{'dark':.6}}],
(9,16):[{'a':'L_hole','z':.12,'fx':{'rays':'L','rs':[.4,.8],'dust':1}}],
(10,0):[{'a':'C_king','z':.1}],(10,1):[{'a':'L_close','z':.1,'fx':{'rays':'L','rs':.4}}],(10,2):[{'a':'L_dan','z':.1}],(10,3):[{'a':'V_up','z':.12}],
(10,4):[{'a':'L_lionL2','z':.1},{'o':3.5,'a':'K_old','z':.08}],(10,5):[{'a':'L_hole','z':.12,'fx':{'rays':'L','rs':.6,'dust':1}}],(10,6):[{'a':'T_wide','z':.08,'fx':{'flick':.04}}],
(10,7):[{'a':'O_off','z':.1,'fx':{'dark':.25}},{'o':2.3,'a':'O_lions','z':.12}],(10,8):[{'a':'C_off','z':.1}],
(11,0):[{'a':'S_king','z':.08},{'o':4.0,'a':'C_city','z':.1}],(11,1):[{'a':'T_wide','z':.1}],(11,2):[{'a':'L_hole','z':.1,'fx':{'rays':'L','rs':.4,'dust':1}}],
(11,3):[{'a':'L_dan','z':.12,'fx':{'rays':'L','rs':.4}}],(11,4):[{'a':'M_fig','z':.1,'fx':{'rays':'M','rs':.45,'dust':1}}],(11,5):[{'a':'L_dan','z':-.08}],
(11,6):[{'a':'V_dan','z':.08},{'o':3.2,'a':'V_up','z':.1}],(11,7):[{'a':'M_fig','z':.08,'fx':{'dark':.2}}],(11,8):[{'a':'M_pack','z':.08,'fx':{'dark':.3}}],
(11,9):[{'a':'L_close','z':.12,'fx':{'rays':'L','rs':.4,'dust':1}}],(11,10):[{'a':'P_lamp','z':.1,'fx':{'flick':.05}}],(11,11):[{'a':'P_man','z':.1,'fx':{'flick':.04}}],
(11,12):[{'a':'V_up','z':.12}],(11,13):[{'a':'V_win','b':'V_up'}],(11,14):[{'a':'P_man','z':-.08,'fx':{'flick':.04}},{'o':4.9,'a':'P_lamp','z':.12,'fx':{'flick':.05}}],
(11,15):[{'a':'O_off','z':.1,'fx':{'dark':.25}}],(11,16):[{'a':'V_dan','z':.12,'fx':{'rays':'V','rs':[.2,.5]}}],
(12,0):[{'a':'L_lionL2','b':'L_dan','fx':{'rays':'L','rs':.4,'dust':1}}],(12,1):[{'a':'C_off','z':.1},{'o':3.3,'a':'V_off','z':.1}],(12,2):[{'a':'L_close','z':.14,'fx':{'rays':'L','rs':.45,'dust':1}}],
(12,3):[{'a':'S_seal','z':.12},{'o':2.3,'a':'V_up','z':.1}],(12,4):[{'a':'T_king','z':.1,'fx':{'dark':[.1,.55],'bw':[0,.8]}}],(12,5):[{'a':'S_face','z':.1,'fx':{'dark':[.1,.55],'bw':[0,.8]}}],
(12,6):[{'a':'S_seal','z':.1,'fx':{'dark':[.1,.55],'bw':[0,.8]}}],(12,7):[{'a':'L_dan','z':.1,'fx':{'rays':'L','rs':[.4,.8],'dust':1}}]}
def rng(b,a,z): return [(b,i) for i in range(a,z)]
SERIE=[
 {'id':'daniel-serie-1','parte':1,'titulo':'Buscaron una falta en Daniel… y no encontraron ninguna','hook':['BUSCARON','UNA FALTA…'],
  'gancho':[(3,4)],'frases':rng(2,0,14)+rng(3,0,14),'cta':'cta2','mood':'tension'},
 {'id':'daniel-serie-2','parte':2,'titulo':'Una ley para castigar la oración. Daniel oró igual','hook':['ORAR ERA','UN DELITO'],
  'gancho':[(4,3)],'frases':rng(4,0,14)+rng(5,0,14),'cta':'cta2','mood':'prayer'},
 {'id':'daniel-serie-3','parte':3,'titulo':'El rey quiso salvarlo y no pudo: Daniel al foso','hook':['EL REY NO','PUDO SALVARLO'],
  'gancho':[(6,12)],'frases':rng(6,0,16)+rng(7,0,13),'cta':'cta3','mood':'dark'},
 {'id':'daniel-serie-4','parte':4,'titulo':'La noche que el rey no pudo dormir (Daniel 6:18-22)','hook':['EL REY NO','PUDO DORMIR'],
  'gancho':[(8,2)],'frases':rng(8,0,12)+rng(9,0,17),'cta':'cta2','mood':'night'},
 {'id':'daniel-serie-5','parte':5,'titulo':'¿Y si Dios no te libra del foso? Lo que enseña Daniel','hook':['¿QUÉ LUGAR','OCUPA DIOS?'],
  'gancho':[(11,15),(11,16)],'frases':rng(10,0,9)+rng(11,0,17)+rng(12,0,8),'cta':'cta2','mood':'hope'}]
def S(b,i): return next(f for f in D['frases'] if f['b']==b and f['i']==i)
for P_ in SERIE:
    seq=P_['gancho']+[k for k in P_['frases'] if k not in P_['gancho']]
    audio=[np.zeros(int(.12*SR),np.float32)]; t=.12; words=[]; sents=[]; keys=[]
    for n,(b,i) in enumerate(seq):
        f=S(b,i); a=f['a']-.07; e=f['e']+.13; seg=fade(VOZ[int(a*SR):int(e*SR)]); off=t-a
        words.append([[w,wa+off,we+off] for w,wa,we in f['w']]); sents.append([f['a']+off,f['e']+off]); keys.append([b,i])
        audio.append(seg); t+=len(seg)/SR
        g=GAP+(.2 if '«' in f['t'] else 0)+(.55 if n==len(P_['gancho'])-1 else 0)+(.35 if n>0 and b!=seq[n-1][0] and n>len(P_['gancho']) else 0)
        audio.append(np.zeros(int(g*SR),np.float32)); t+=g
    hook_end=sents[len(P_['gancho'])-1][1]
    audio.append(np.zeros(int(.3*SR),np.float32)); t+=.3
    c=dec(os.path.join(ROOT,'insumos-voz','2026-11-11-bases-daniel-verticales',P_['cta']+'.mp3')); sp=c[np.abs(c)>.02]; vs=VOZ[np.abs(VOZ)>.02]
    c*=np.sqrt(np.mean(vs**2))/np.sqrt(np.mean(sp**2)); t_cta=t; cw=[]
    for txt,a,e in CTA[P_['cta']]:
        ws=txt.split(); tot=sum(syl(w)+.5 for w in ws); tt=a
        for w in ws: d=(syl(w)+.5)/tot*(e-a); cw.append([w,t+tt,t+tt+d]); tt+=d
    words.append(cw); sents.append([t,t+CTA[P_['cta']][-1][2]]); keys.append(['cta',0]); audio.append(c); t+=len(c)/SR
    audio.append(np.zeros(int(2.0*SR),np.float32)); t+=2.0
    y=np.concatenate(audio); tmp=os.path.join(OUT,P_['id']+'.raw.wav')
    w=wave.open(tmp,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-v','error','-i',tmp,'-af',f'atempo={TEMPO}','-ar',str(SR),os.path.join(OUT,P_['id']+'.voz.wav')],check=True); os.remove(tmp)
    q=lambda x:round(x/TEMPO,3); planos=[]
    for n,(b,i) in enumerate(seq):
        for v in P[(b,i)]:
            s={k:v[k] for k in v if k!='o'}; s['t']=q(sents[n][0]+v.get('o',0))-.25; planos.append(s)
    planos[0]['t']=0
    cfg={'id':P_['id'],'titulo':P_['titulo'],'hook':P_['hook'],'hook_end':q(hook_end)+.35,'serie':f'DANIEL 6  ·  PARTE {P_["parte"]} DE 5','mood':P_['mood'],
         'dur':q(t),'fps':30,'cta':q(t_cta),'title_card':None,'planos':planos,'claves':keys,
         'frases':[[q(a),q(e)] for a,e in sents],'palabras':[[[w,q(a),q(e)] for w,a,e in ws] for ws in words]}
    json.dump(cfg,open(os.path.join(OUT,P_['id']+'.json'),'w'),ensure_ascii=False)
    print(P_['id'],'dur',cfg['dur'],'gancho',cfg['hook_end'],'planos',len(planos))
