import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCreateReservation } from '@workspace/api-client-react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Coffee, Leaf, MapPin, Menu, Phone, Send, X } from 'lucide-react';
import './casa.css';

const queryClient = new QueryClient();
const navItems = [
  ['Inicio', '#inicio'],
  ['Nosotros', '#nosotros'],
  ['Menú', '#menu'],
  ['Servicios', '#servicios'],
  ['Ubicación', '#ubicacion'],
  ['Reservaciones', '#reservaciones'],
];
const address = 'Libertad 1700, Colonia Americana, Guadalajara, Jalisco, México';
const mapsQuery = encodeURIComponent(address);

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="wordmark" href="#inicio" aria-label="Casa Fuera de Casa, inicio" onClick={() => setMenuOpen(false)}>
          <span className="wordmark-mark"><Leaf size={17} strokeWidth={1.5} /></span>
          <span className="wordmark-copy"><strong>casa fuera</strong><small>de casa</small></span>
        </a>
        <div className="header-address"><MapPin size={13} /> Libertad 1700, Col. Americana</div>
        <nav className={`desktop-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Navegación principal">
          {navItems.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="nav-phone" href="tel:+523338257936"><Phone size={13} /> +52 (33) 3825-7936</a>
        </nav>
        <button className="menu-toggle" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} data-testid="button-mobile-menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? 'mobile-menu-open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Navegación móvil">
          {navItems.map(([label, href], i) => (
            <a key={href} href={href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
              <span className="mobile-index">0{i + 1}</span>{label}<ArrowUpRight size={16} />
            </a>
          ))}
          <a className="mobile-phone" href="tel:+523338257936" tabIndex={menuOpen ? 0 : -1}><Phone size={16} /> +52 (33) 3825-7936</a>
        </nav>
      </div>
    </header>
  );
}

function ReservationForm() {
  const createReservation = useCreateReservation();
  const [fields, setFields] = useState({ name: '', email: '', phone: '', date: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const updateField = (key: keyof typeof fields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (submitted) setErrors((current) => ({ ...current, [key]: '' }));
    if (success) setSuccess(false);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (fields.name.trim().length < 2 || fields.name.trim().length > 120) next.name = 'Escribe tu nombre (al menos 2 caracteres).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()) || fields.email.length > 254) next.email = 'Revisa el formato de tu correo electrónico.';
    if (!/^\+?[0-9][0-9 ()-]{6,22}$/.test(fields.phone.trim())) next.phone = 'Escribe un teléfono válido con lada.';
    if (!fields.date) next.date = 'Selecciona una fecha para tu visita.';
    else if (fields.date < minDate) next.date = 'La fecha no puede ser anterior a hoy.';
    if (fields.message.length > 1500) next.message = 'El mensaje no puede superar 1,500 caracteres.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setSuccess(false);
    if (!validate()) return;
    createReservation.mutate(
      { data: { name: fields.name.trim(), email: fields.email.trim(), phone: fields.phone.trim(), reservationDate: fields.date, ...(fields.message.trim() ? { message: fields.message.trim() } : {}) } },
      {
        onSuccess: () => {
          setSuccess(true);
          setFields({ name: '', email: '', phone: '', date: '', message: '' });
          setErrors({});
          setSubmitted(false);
        },
      },
    );
  };

  return (
    <div className="reservation-layout">
      <div className="reservation-intro">
        <p className="eyebrow eyebrow-light">Una mesa te espera</p>
        <h2 className="serif">Reserva tu<br /><em>visita.</em></h2>
        <p>Déjanos tus datos y nos pondremos en contacto contigo para confirmar tu reservación.</p>
        <div className="reservation-note"><span className="note-dot" /> Solicitud sujeta a confirmación por parte del establecimiento.</div>
        <a href="tel:+523338257936" className="reserve-call"><Phone size={16} /> +52 (33) 3825-7936 <ArrowUpRight size={14} /></a>
      </div>
      <form className="reservation-form" onSubmit={handleSubmit} noValidate>
        {success && <div className="form-success" role="status" data-testid="status-reservation-success"><span className="success-icon"><Check size={17} /></span><p>¡Gracias por contactarnos! Tu solicitud ha sido recibida. Nos pondremos en contacto contigo para confirmar los detalles.</p></div>}
        {createReservation.isError && <div className="form-error-banner" role="alert" data-testid="status-reservation-error">No pudimos registrar tu solicitud. Inténtalo de nuevo en un momento.</div>}
        <div className="form-row">
          <FormField label="Nombre completo" id="reservation-name" error={errors.name}>
            <input id="reservation-name" name="name" autoComplete="name" required value={fields.name} onChange={(e) => updateField('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'error-name' : undefined} placeholder="Tu nombre" />
          </FormField>
          <FormField label="Correo electrónico" id="reservation-email" error={errors.email}>
            <input id="reservation-email" name="email" type="email" autoComplete="email" required value={fields.email} onChange={(e) => updateField('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'error-email' : undefined} placeholder="nombre@correo.com" />
          </FormField>
        </div>
        <div className="form-row">
          <FormField label="Número de teléfono" id="reservation-phone" error={errors.phone}>
            <input id="reservation-phone" name="phone" type="tel" autoComplete="tel" required value={fields.phone} onChange={(e) => updateField('phone', e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'error-phone' : undefined} placeholder="+52 33 0000 0000" />
          </FormField>
          <FormField label="Fecha de reservación" id="reservation-date" error={errors.date}>
            <input id="reservation-date" name="date" type="date" min={minDate} required value={fields.date} onChange={(e) => updateField('date', e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'error-date' : undefined} />
          </FormField>
        </div>
        <FormField label="Mensaje adicional" id="reservation-message" error={errors.message} optional>
          <textarea id="reservation-message" name="message" rows={3} maxLength={1500} value={fields.message} onChange={(e) => updateField('message', e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'error-message' : 'message-hint'} placeholder="Número de personas, comentarios o solicitudes especiales" />
        </FormField>
        <div className="form-bottom"><span id="message-hint">El envío no confirma automáticamente la reservación.</span><button type="submit" className="button button-dark" disabled={createReservation.isPending} data-testid="button-submit-reservation">{createReservation.isPending ? <><span className="button-loader" /> Enviando solicitud</> : <>Enviar solicitud <Send size={15} /></>}</button></div>
      </form>
    </div>
  );
}

function FormField({ label, id, error, optional = false, children }: { label: string; id: string; error?: string; optional?: boolean; children: ReactNode }) {
  const errorId = `error-${id.replace('reservation-', '')}`;
  return <div className={`form-field ${error ? 'field-invalid' : ''}`}><label htmlFor={id}>{label}{optional && <span className="optional"> (opcional)</span>}</label>{children}{error && <span className="field-error" id={errorId}>{error}</span>}</div>;
}

function Home() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.scroll-reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('revealed'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow reveal">Colonia Americana · Guadalajara</p>
            <h1 className="serif reveal reveal-delay">Un lugar para<br />sentirte <em>como en casa.</em></h1>
            <p className="hero-description reveal reveal-late">Disfruta de comida casera, un ambiente acogedor y momentos especiales en Casa Fuera de Casa.</p>
            <div className="hero-actions reveal reveal-late"><a href="#menu" className="button button-green">Conoce nuestro menú <ArrowRight size={16} /></a><a href="#reservaciones" className="text-link">Reserva tu mesa <ArrowDown size={14} /></a></div>
            <div className="hero-address"><span className="hero-line" /> Libertad 1700, Col. Americana</div>
          </div>
          <div className="hero-art">
            <img src="/hero-cafeteria.png" alt="Guisados y pasteles en la vitrina de la cafetería" />
            <div className="photo-caption"><span>UN MOMENTO PARA TI</span><span>GUADALAJARA, JAL.</span></div>
            <div className="hero-stamp"><span>HECHO PARA</span><strong>sentirse<br />en casa</strong><Leaf size={17} /></div>
          </div>
          <span className="hero-side-label">BUENA COMIDA · BUENA COMPAÑÍA</span>
        </section>

        <section className="about section-pad" id="nosotros">
          <div className="about-photo scroll-reveal"><img src="/cafe-table.jpg" alt="Detalle de una mesa con luz natural en un espacio cálido" /><span className="photo-number">01 / UNA PAUSA</span></div>
          <div className="about-copy scroll-reveal">
            <p className="eyebrow">Un espacio para compartir</p>
            <h2 className="serif">Un pedacito de hogar<br />en <em>Guadalajara.</em></h2>
            <p>En Casa Fuera de Casa buscamos ofrecer un espacio acogedor donde disfrutar de comida casera, compartir momentos y hacer una pausa en la rutina. Queremos que cada visita se sienta como llegar a un lugar familiar.</p>
            <a href="#ubicacion" className="under-link">Encuentra tu camino <ArrowUpRight size={15} /></a>
            <div className="about-quote"><span>“</span><p>Una mesa, algo rico<br />y tiempo para estar.</p></div>
          </div>
        </section>

        <section className="menu-section section-pad" id="menu">
          <div className="section-heading scroll-reveal"><div><p className="eyebrow">Un adelanto editable</p><h2 className="serif">Sabores que se sienten<br /><em>como en casa.</em></h2></div><p className="heading-aside">Una muestra visual para imaginar la mesa. Los ejemplos y precios no corresponden al menú oficial.</p></div>
          <div className="demo-notice"><span className="notice-mark">i</span><span><strong>Contenido de demostración — editable.</strong> Los nombres y precios son ejemplos de diseño, no platillos ni precios confirmados de Casa Fuera de Casa.</span></div>
          <div className="menu-grid">
            <article className="menu-card scroll-reveal"><div className="menu-photo"><img src="/menu-breakfast.jpg" alt="Fotografía ilustrativa de desayuno; no confirma el menú oficial" loading="lazy" /></div><div className="menu-card-copy"><span className="menu-category">EJEMPLO · DESAYUNOS</span><h3>Desayuno de temporada</h3><p>Ejemplo editable; reemplázalo con la descripción oficial.</p><span className="menu-price">Precio editable</span></div></article>
            <article className="menu-card scroll-reveal"><div className="menu-photo"><img src="/cafe-table.jpg" alt="Fotografía ilustrativa de comida casera; no confirma el menú oficial" loading="lazy" /></div><div className="menu-card-copy"><span className="menu-category">EJEMPLO · COMIDA CASERA</span><h3>Receta de casa</h3><p>Ejemplo editable; reemplázalo con la descripción oficial.</p><span className="menu-price">Precio editable</span></div></article>
            <article className="menu-card scroll-reveal"><div className="menu-photo"><img src="/menu-beverage.jpg" alt="Fotografía ilustrativa de una bebida; no confirma la oferta actual" loading="lazy" /></div><div className="menu-card-copy"><span className="menu-category">EJEMPLO · BEBIDAS</span><h3>Bebida de la casa</h3><p>Ejemplo editable; reemplázalo con la descripción oficial.</p><span className="menu-price">Precio editable</span></div></article>
            <article className="menu-card scroll-reveal"><div className="menu-photo"><img src="/menu-specialty.jpg" alt="Fotografía ilustrativa de repostería; no confirma el menú oficial" loading="lazy" /></div><div className="menu-card-copy"><span className="menu-category">EJEMPLO · ESPECIALIDADES</span><h3>Especialidad de temporada</h3><p>Ejemplo editable; reemplázalo con la descripción oficial.</p><span className="menu-price">Precio editable</span></div></article>
          </div>
          <p className="menu-footnote">La carta real debe actualizarse con información proporcionada por el establecimiento.</p>
        </section>

        <section className="services-section section-pad" id="servicios">
          <div className="services-heading scroll-reveal"><p className="eyebrow eyebrow-light">Una forma de estar</p><h2 className="serif">Ven por lo sencillo.<br /><em>Quédate por cómo se siente.</em></h2><p>Categorías generales de experiencia; consulta directamente con el establecimiento para conocer su oferta actual.</p></div>
          <div className="services-grid">
            <article className="service-card scroll-reveal"><div className="service-photo"><img src="/cafe-table.jpg" alt="" loading="lazy" /></div><div className="service-meta"><Coffee size={22} strokeWidth={1.4} /><span className="service-no">01</span></div><h3 className="serif">Comida casera</h3><p>Sabores y platillos inspirados en la cocina de hogar.</p><span className="service-rule" /></article>
            <article className="service-card scroll-reveal"><div className="service-photo"><img src="/menu-beverage.jpg" alt="" loading="lazy" /></div><div className="service-meta"><Leaf size={22} strokeWidth={1.4} /><span className="service-no">02</span></div><h3 className="serif">Café y bebidas</h3><p>Un espacio para disfrutar una bebida y acompañar tus momentos.</p><span className="service-rule" /></article>
            <article className="service-card scroll-reveal"><div className="service-photo"><img src="/menu-breakfast.jpg" alt="" loading="lazy" /></div><div className="service-meta"><ArrowDown size={22} strokeWidth={1.4} /><span className="service-no">03</span></div><h3 className="serif">Desayunos</h3><p>Una idea para comenzar el día en un ambiente tranquilo.</p><span className="service-rule" /></article>
            <article className="service-card scroll-reveal"><div className="service-photo"><img src="/cafe-table.jpg" alt="" loading="lazy" /></div><div className="service-meta"><MapPin size={22} strokeWidth={1.4} /><span className="service-no">04</span></div><h3 className="serif">Espacio acogedor</h3><p>Un lugar para reunirte, relajarte y compartir.</p><span className="service-rule" /></article>
          </div>
        </section>

        <section className="location section-pad" id="ubicacion">
          <div className="location-copy scroll-reveal"><p className="eyebrow">Por aquí nos encuentras</p><h2 className="serif">Visítanos.</h2><p>Casa Fuera de Casa está en la Colonia Americana, Guadalajara.</p><div className="location-detail"><MapPin size={18} /><div><span>Dirección</span><address>{address}</address></div></div><div className="location-detail"><Phone size={17} /><div><span>Teléfono</span><a href="tel:+523338257936">+52 (33) 3825-7936</a></div></div><a className="button button-green directions-button" href={`https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`} target="_blank" rel="noreferrer">Cómo llegar <ArrowUpRight size={16} /></a></div>
          <div className="map-frame scroll-reveal"><iframe title="Mapa de Google Maps: Casa Fuera de Casa, Libertad 1700, Colonia Americana, Guadalajara" src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /><a className="map-chip" href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} target="_blank" rel="noreferrer"><MapPin size={13} /> Ver mapa en Google Maps</a></div>
        </section>

        <section className="reservation-section" id="reservaciones"><ReservationForm /></section>
      </main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand"><a className="footer-wordmark" href="#inicio"><span className="footer-mark"><Leaf size={19} /></span><span>casa fuera<small>de casa</small></span></a><p>Un lugar para sentirte<br />como en casa.</p></div>
          <div className="footer-column"><p className="footer-label">ENCUÉNTRANOS</p><address>{address}</address><a href="tel:+523338257936">+52 (33) 3825-7936</a></div>
          <div className="footer-column academic"><p className="footer-label">PROYECTO ACADÉMICO</p><p><strong>Alumno</strong>Juan Manuel Ramos Reynaga</p><p><strong>Materia</strong>Desarrollo de Aplicaciones Web en la Nube y Móviles</p><p><strong>Profesor</strong>Zeus Emanuel Gutiérrez Cobián</p><p><strong>Calendario</strong>2026B</p></div>
          <div className="cucei-placeholder" aria-label="Logo institucional de CUCEI, Universidad de Guadalajara">
            <img className="cucei-logo" src="/logo-cucei.png" alt="Logotipo institucional de CUCEI" />
            <div className="cucei-copy"><strong>CUCEI</strong><span>Centro Universitario de Ciencias Exactas e Ingenierías</span><small>Universidad de Guadalajara</small></div>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Casa Fuera de Casa</span><span>Libertad 1700 · Colonia Americana · Guadalajara, Jalisco</span><a href="#inicio">Volver arriba <ChevronDown size={13} /></a></div>
      </footer>
    </>
  );
}

function App() {
  return <QueryClientProvider client={queryClient}><Home /></QueryClientProvider>;
}

export default App;
