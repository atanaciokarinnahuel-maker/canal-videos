"""Los 8 Shorts sacados del largo "Estaba escrito (Parte 1)": gancho nuevo + tramo del largo + cierre nuevo.
Cada tramo se da con la frase donde empieza, la frase donde termina y el segundo del largo desde el que se busca."""
LARGO = "insumos-voz/largo-01-parte1"
CTA = ("[softly] Esta es solo una de las profecías. [pause] La historia completa está en el video: Estaba escrito. "
       "[dramatically] Búscalo en el canal… y suscríbete.")
SHORTS = [
 dict(id="abel", desde=156, ini="adan y eva tuvieron", fin="habla mejor que la de abel", cap=("GÉNESIS 4", "La sangre de Abel"),
      gancho="[whispers] [dramatically] El primer asesinato de la historia… dejó una sangre que todavía habla."),
 dict(id="juda", desde=403, ini="isaac tuvo un hijo", fin="ve un cordero como inmolado", cap=("GÉNESIS 49", "El cetro de Judá"),
      gancho="[dramatically] Un anciano, en su lecho de muerte, anunció de qué familia vendría el Rey… [whispers] y nadie lo entendió."),
 dict(id="pascua", desde=461, ini="los descendientes de jacob", fin="fue sacrificada por nosotros", cap=("ÉXODO 12", "La sangre en la puerta"),
      gancho="[whispers] [dramatically] Esa noche, en Egipto, una sola cosa separaba la vida de la muerte: [pause] sangre en una puerta."),
 dict(id="levitico", desde=569, ini="en el desierto dios le dio", fin="habiendo obtenido eterna redencion", cap=("LEVÍTICO 17", "La sangre y la remisión"),
      gancho="[dramatically] ¿Por qué la Biblia está llena de sangre? [pause] [softly] Dios mismo lo explicó."),
 dict(id="serpiente", desde=697, ini="en el desierto el pueblo volvio", fin="y bastaba con mirar", cap=("NÚMEROS 21", "La serpiente de bronce"),
      gancho="[dramatically] Dios mandó a hacer una serpiente… [whispers] y el que la miraba, vivía. ¿Por qué?"),
 dict(id="profeta", desde=763, ini="antes de morir moises", fin="como moises era jesus", cap=("DEUTERONOMIO 18", "Un profeta como Moisés"),
      gancho="[dramatically] Moisés anunció que vendría otro profeta como él. [whispers] ¿Quién era?"),
 dict(id="job", desde=804, ini="en uno de los libros", fin="con sus propios ojos", cap=("JOB 19", "Yo sé que mi Redentor vive"),
      gancho="[softly] Lo perdió todo… [dramatically] y aun así dijo una de las frases más asombrosas de la Biblia."),
 dict(id="salmo16", desde=842, ini="el rey david escribe", fin="todos nosotros somos testigos", cap=("SALMO 16", "No verá corrupción"),
      gancho="[dramatically] Mil años antes de la cruz, David escribió algo… [whispers] que solo una tumba vacía podía cumplir."),
]
