#!/usr/bin/env python3
"""Guion de la Parte 2. Escribe parte2_lineas.json (para scripts/generar_dialogo.py) y cuenta caracteres."""
import json, re
V={"narrador":"t3eeeqhBjrUqcrPvDqUn","dios":"t3eeeqhBjrUqcrPvDqUn","jesus":"BPwS5yO6aXvwg8auqNwS","david":"4XUsiqPDK4UACIM2BILe",
   "isaias":"k0cKCpdFDYiojW6PwPrO","miqueas":"GcxVzkrklctDNSL0D1AO","zacarias":"GcxVzkrklctDNSL0D1AO","sacerdote":"57D8YIbQSuE3REDPO6Vm","angel":"18GZPpJvaVG53Nt3H52N"}
p1=json.load(open("../largo-01-estaba-escrito/parte1_lineas.json"))["voces"]
for k in ("m1","m2","m3","m4","m5"): V[k]=p1[k]
M=["m1","m2","m3","m4","m5"]
L=[]
def n(t,p=.4,**k): L.append(dict(v="narrador",t=t,pausa=p,**k))
def d(v,t,p=.45,**k): L.append(dict(v=v,t=t,pausa=p,**k))
# 1 · El salmo de la cruz
n("[curious] Un hombre contó la muerte de Jesús… unos mil años antes de que ocurriera. [warmly] Y empezó por el grito:",.25)
d("david","[sad] Dios mío, Dios mío, ¿por qué me has desamparado?",.4)
n("[warmly] Es el Salmo 22, el que dejamos pendiente. [softly] Siglos después, ese mismo grito se oye en el Gólgota. Sale de los labios de Jesús. Y el salmo sigue:",.3)
d("david","[sad] Todos los que me ven me escarnecen; estiran la boca, menean la cabeza, diciendo: Se encomendó a Jehová; líbrele él.",.4)
n("[warmly] Frente a la cruz, la gente meneaba la cabeza. Y los principales sacerdotes se burlaban:",.25)
d("sacerdote","[mocking] Confió en Dios; líbrele ahora si le quiere.",.35)
n("[curious] Casi las mismas palabras. Se reían de él… y estaban cumpliendo el salmo.",.35)
d("david","[softly] Horadaron mis manos y mis pies. [pause] Repartieron entre sí mis vestidos, y sobre mi ropa echaron suertes.",.4)
n("[warmly] Al pie de la cruz, los soldados hacen cuatro partes con su ropa. Pero la túnica no tiene costura… y la sortean. [softly] Repartir, y echar suertes. Las dos cosas. Tal como estaba escrito.",.7)
# 2 · La virgen y el niño
n("[warmly] Casi tres siglos después de David, Isaías recibe una señal que parecía imposible:",.25)
d("isaias","[elderly voice] El Señor mismo os dará señal: He aquí que la virgen concebirá, y dará a luz un hijo, y llamará su nombre Emanuel.",.4)
n("[softly] Emanuel: Dios con nosotros. [warmly] Unos setecientos años más tarde, un ángel visita a una virgen de Nazaret. Se llama María. Y Mateo escribe: todo esto aconteció para que se cumpliese lo dicho por el Señor.",.4)
n("[curious] ¿Y quién era ese niño? Isaías también lo dijo:",.2)
d("isaias","[warmly] Porque un niño nos es nacido, hijo nos es dado… y se llamará su nombre Admirable, Consejero, Dios Fuerte, Padre Eterno, Príncipe de Paz.",.4)
n("[amazed] Un niño… llamado Dios Fuerte.",.7)
# 3 · Belén
n("[curious] ¿Y dónde iba a nacer? El profeta Miqueas escribió el nombre del pueblo:",.25)
d("miqueas","[elderly voice] Pero tú, Belén Efrata, pequeña para estar entre las familias de Judá, de ti me saldrá el que será Señor en Israel.",.4)
n("[warmly] Había un problema: María y José vivían en Nazaret, a varios días de camino. Entonces el emperador de Roma ordena un censo, y José tiene que viajar… [softly] a Belén. Augusto no obedecía a Miqueas. Pero firmó la orden… y Jesús nació justo ahí.",.7)
# 4 · El rey en un burro
n("[warmly] Unos quinientos años antes de Cristo, Zacarías le anuncia a Jerusalén cómo iba a llegar su Rey:",.25)
d("zacarias","[excited] Alégrate mucho, hija de Sion… he aquí tu rey vendrá a ti, justo y salvador, humilde, y cabalgando sobre un asno.",.35)
n("[curious] No en un caballo de guerra. En un burro prestado. [warmly] Así entra Jesús en Jerusalén, y la multitud grita:",.15)
d(M,"[shouting] [excited] ¡Hosanna al Hijo de David!",.4,efecto="multitud")
n("[softly] Días después, en la misma ciudad, el grito fue otro:",.15)
d(M,"[shouting] [angry] ¡Crucifícale!",.7,efecto="multitud")
# 5 · Treinta monedas
n("[warmly] Zacarías escribió hasta el precio: treinta piezas de plata. [softly] Judas cobró… treinta piezas de plata. [curious] Y el profeta vio adónde irían a parar: al templo, y al alfarero. Judas las arrojó en el templo. Y con ellas compraron el campo del alfarero.",.7)
# 6 · Getsemaní y el Siervo
n("[softly] Esa noche, en un huerto llamado Getsemaní, Jesús ora de rodillas. Sabe lo que viene.",.3)
d("jesus","[sad] [softly] Padre, si quieres, pasa de mí esta copa; [warmly] pero no se haga mi voluntad, sino la tuya.",.5)
n("[softly] Y era su sudor como grandes gotas de sangre que caían hasta la tierra. [pause] Todavía nadie lo había tocado.",.4)
n("[warmly] Lo arrestan. Le ponen una corona de espinas. Lo acusan… [softly] y él no responde ni una palabra. Isaías lo había escrito:",.25)
d("isaias","[sad] Angustiado él, y afligido, no abrió su boca; como cordero fue llevado al matadero.",.4)
n("[warmly] Como cordero. [softly] El de Abel. El de la Pascua. Todos apuntaban a él. [curious] ¿Y por qué tenía que morir?",.25)
d("isaias","[sad] Mas él herido fue por nuestras rebeliones, molido por nuestros pecados; el castigo de nuestra paz fue sobre él, y por su llaga fuimos nosotros curados.",.5)
n("[softly] Nuestras rebeliones. Nuestros pecados. [warmly] El castigo era nuestro… y lo llevó él.",.6)
# 7 · Consumado es
n("[warmly] Por eso Dios podía hacer esta promesa:",.2)
d("dios","[deep voice] Si vuestros pecados fueren como la grana, como la nieve serán emblanquecidos.",.4,efecto="eco")
n("[softly] De rojo como la sangre… a blanco como la nieve. [pause] Eso se compró en la cruz. Y allí, Jesús dice:",.3)
d("jesus","[sad] [warmly] Consumado es.",.7)
n("[softly] La obra estaba completa. [warmly] Un soldado le abre el costado con una lanza, y sale sangre y agua. Zacarías ya había escrito lo que Dios dijo:",.25)
d("dios","[deep voice] [sad] Mirarán a mí, a quien traspasaron.",.35,efecto="eco")
n("[amazed] Lee otra vez: a mí. [softly] El que habla es Dios… y dice que fue traspasado.",.7)
# 8 · La tumba
n("[softly] Un hombre rico, José de Arimatea, lo pone en su sepulcro nuevo. [curious] Isaías también lo dijo: con los ricos fue en su muerte. [softly] Hacen rodar la piedra. Y todo queda en silencio.",.6)
n("[curious] ¿Terminó ahí? [warmly] No. Jesús ya había dado la señal:",.25)
d("jesus","[warmly] Como estuvo Jonás en el vientre del gran pez tres días y tres noches, así estará el Hijo del Hombre en el corazón de la tierra tres días y tres noches.",.45)
n("[softly] Muy de mañana, el primer día de la semana, unas mujeres llegan al sepulcro. [curious] La piedra no está en su lugar. Y un ángel les dice:",.3)
d("angel","[warmly] [excited] No está aquí, pues ha resucitado, como dijo.",.6)
n("[warmly] Vivo. Después se presenta ante sus discípulos, les muestra sus manos y sus pies, y les dice la frase que explica toda esta historia:",.3)
d("jesus","[warmly] Que era necesario que se cumpliese todo lo que está escrito de mí en la ley de Moisés, en los profetas y en los salmos.",.5)
n("[softly] La ley. Los profetas. Los salmos. [warmly] Estaba escrito.",.9)
# 9 · Invitación y oración
n("[warmly] Y ahora te hablo a ti. Todo esto se escribió para que creas. [softly] Todos hemos pecado, y ninguna buena obra puede borrar eso. Pero la Biblia dice: por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios; no por obras, para que nadie se gloríe.",.45)
n("[warmly] Es un regalo. Y se recibe creyendo: si confesares con tu boca que Jesús es el Señor, y creyeres en tu corazón que Dios le levantó de los muertos, serás salvo.",.45)
n("[softly] No te salva repetir una oración. Te salva Cristo. [warmly] Pero si hoy crees en él, puedes decírselo conmigo:",.7)
n("[softly] Señor Jesús… [pause] reconozco que soy pecador. [pause] Creo que moriste por mis pecados… [pause] y que Dios te levantó de los muertos. [pause] No confío en mis obras. Confío solo en ti. [pause] Sé mi Señor y mi Salvador. [pause] Gracias por perdonarme. Amén.",.9)
n("[warmly] Si hoy creíste en él, cuéntamelo en los comentarios. Empieza a leer el Evangelio de Juan, y busca una iglesia donde se predique la Biblia. [pause] [softly] Estaba escrito… [warmly] y se cumplió.",1.2)
json.dump({"modelo":"eleven_v4","grave":1.0,"voces":V,"lineas":L},open("parte2_lineas.json","w"),ensure_ascii=False,indent=0)
c=sum(len(l["t"])*(len(l["v"]) if isinstance(l["v"],list) else 1) for l in L)
lim=sum(len(re.sub(r"\[.*?\]\s*","",l["t"])) for l in L)
print(len(L),"líneas · a pagar",c,"· hablado",lim)
