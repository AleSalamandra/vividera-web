import SplatExperience from '../components/SplatExperience.jsx';
export default function Home() {
  return <main>
    <header className="header wrap">
      <a className="wordmark" href="#inicio" aria-label="Vividera, inicio">vividera<span>.</span></a>
      <nav aria-label="Navegación"><a href="#estudio">Estudio</a><a href="#proyectos">Proyectos</a></nav>
      <a className="header-link" href="#proyectos">Explorar espacio <span aria-hidden="true">↗</span></a>
    </header>
    <div id="inicio" className="intro wrap">
      <div><p className="eyebrow"><span className="dot"/> Interiorismo · Reformas · Diseño</p><h1>Lugares que<br/><em>habitar.</em></h1></div>
      <p className="intro-copy">Diseñamos espacios para las personas que los viven.<br/><br/>Una forma diferente de mirar, imaginar y transformar lo que nos rodea.</p>
    </div>
    <section id="proyectos" className="project wrap" aria-label="Exploración 3D">
      <div className="section-label"><span>01 / Exploración espacial</span><span>Laboratorio visual · 2026</span></div>
      <SplatExperience />
      <div className="project-caption"><div><p className="eyebrow">En desarrollo / 001</p><h2>Una mirada en profundidad.</h2></div><p>Prototipo interactivo de una escena 3D. Mueve el cursor para descubrir el espacio desde diferentes puntos de vista.</p></div>
    </section>
    <section id="estudio" className="about wrap"><p className="eyebrow">El estudio</p><h2>Los espacios no solo se miran.<br/> <em>Se viven.</em></h2><p>Vividera nace de una idea sencilla: cada lugar debería responder a las necesidades, los hábitos y la identidad de quienes lo habitan.</p></section>
    <footer className="footer wrap"><a className="wordmark" href="#inicio">vividera<span>.</span></a><span>Estudio de diseño · Prototipo web 01</span><a href="#inicio">Volver arriba ↑</a></footer>
  </main>;
}
