// S15 36.674–38.800 — end card: the full Starship stack at night under the moon (right, feathered into black),
// the SpaceX wordmark + spacex.com (left), small sources line. Credits text is assembled from credits.json at integration.
(() => {
  const T0 = 66.674, T1 = 70.3;   // v2
  const CREDITS = ['Unofficial fan film · internal viewing only',
    'Photos: SpaceX · NASA / Joel Kowsky · Steve Jurvetson · Tony Webster · JD Lasica · FlyingSinger · David Shankbone · Duncan.Hull · Forest Katsch · Jared Krahn · Jenny Hautmann · Ka23 13 · Wcamp9 · Dktue · Hotel Pika · Mobilus In Mobili · OnInnovation (Wikimedia Commons)',
    'News images & headlines: CNBC · AP · NBC News · Space.com · The Verge · The Guardian · Tatler · Money.com · India Today · Astroengine',
    'Orbital data: CelesTrak (SpaceX ephemerides) · Earth maps: Solar System Scope, based on NASA imagery'].map((l) => l.split(' · ').map((x) => x.replace(/ /g, '\u00a0')).join(' · ')).join('\n');   // names never break mid-name
  scene({
    id: 's15', t0: T0, t1: T1, z: 15,
    build(el, S) {
      css(el, { background: '#000' });
      // portrait photo 3072×4080 → full height on the right
      const H = 1080 * 1.04, W = H * 3072 / 4080;
      S.ph = h('img', { class: 'abs', src: 'img/starship/starship_moonset.jpg', style: { left: `${1920 - W + 40}px`, top: `${(1080 - H) / 2}px`, width: `${W}px`, height: `${H}px`, transformOrigin: '60% 70%',
        webkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%)' } }, el);
      S.logo = h('img', { class: 'abs', src: 'img/logo/spacex_logo_white.svg', style: { left: '150px', top: '420px', width: '720px' } }, el);
      S.url = h('div', { class: 'abs', style: { left: '156px', top: '560px', fontFamily: F.sans, fontWeight: 500, fontSize: '44px', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.9)' } }, el, 'spacex.com');
      S.note = h('div', { class: 'abs', style: { left: '156px', bottom: '48px', width: '1000px', fontFamily: F.sans, fontSize: '22px', lineHeight: '1.45', color: 'rgba(255,255,255,0.72)', whiteSpace: 'pre-line' } }, el, CREDITS);
    },
    draw(lt, t, S) {
      const a = GLIDE(prog(lt, 0.0, 0.35));
      S.ph.style.transform = `scale(${1.06 - 0.04 * (lt / 3.626)})`;
      S.logo.style.opacity = S.url.style.opacity = String(a);
      S.logo.style.transform = `translateY(${(1 - a) * 18}px)`;
      S.url.style.opacity = String(GLIDE(prog(lt, 0.25, 0.6)));
      S.note.style.opacity = String(GLIDE(prog(lt, 0.4, 0.8)));
    },
  });
})();
