(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const make = (tag, id) => { const el = document.createElement(tag); el.id = id; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el); return el; };

  /* مشهد ثلاثي الأبعاد: سحابة ← جسيم شحمي ← حلزون DNA ← خلية ← إطلاق الدواء */
  const scene3d = () => {
    const T = window.THREE, cv = make('canvas', 'fxScene');
    let gl;
    try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch { cv.remove(); return; }
    document.documentElement.classList.add('fx-3d');
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
    cam.position.z = 11;
    const N = innerWidth < 1024 ? 7000 : 16000, TAU = Math.PI * 2, rnd = Math.random;
    const ball = (i, n, r) => { const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r]; };
    const M = Math.floor(N * 0.8);
    const shapes = [
      () => [(rnd() - 0.5) * 22, (rnd() - 0.5) * 14, (rnd() - 0.5) * 10],
      (i) => i < M ? ball(i % (M / 2 | 0), M / 2 | 0, i < M / 2 ? 2.5 : 2.15) : ball(i - M, N - M, 0.9 * Math.cbrt(rnd())),
      (i) => {
        const t = rnd(), a = t * TAU * 3, y = (t - 0.5) * 8, k = i % 5;
        const j = () => (rnd() - 0.5) * 0.14;
        if (k === 4) { const u = Math.round(t * 36) / 36, b = u * TAU * 3, m = rnd() * 2 - 1; return [Math.cos(b) * 1.5 * m, (u - 0.5) * 8, Math.sin(b) * 1.5 * m]; }
        const ph = k % 2 ? Math.PI : 0;
        return [Math.cos(a + ph) * 1.5 + j(), y + j(), Math.sin(a + ph) * 1.5 + j()];
      },
      (i) => {
        if (i >= M) return ball(i - M, N - M, 1.1 * Math.cbrt(rnd()));
        const v = ball(i, M, 2.7), w = 1 + 0.09 * Math.sin(v[0] * 4) * Math.sin(v[1] * 4) * Math.sin(v[2] * 4) + (i % 9 ? 0 : 0.22);
        return v.map((n) => n * w);
      },
      (i) => i >= M ? ball(i - M, N - M, 2.4 * Math.cbrt(rnd())) : ball(i, M, 3.4 + rnd() * 1.6),
    ];
    const geo = new T.BufferGeometry();
    shapes.forEach((f, k) => {
      const arr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) arr.set(f(i), i * 3);
      geo.setAttribute(k ? `p${k}` : 'position', new T.BufferAttribute(arr, 3));
    });
    const gold = new Float32Array(N), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { gold[i] = i >= M ? 1 : 0; seed[i] = rnd(); }
    geo.setAttribute('gold', new T.BufferAttribute(gold, 1));
    geo.setAttribute('seed', new T.BufferAttribute(seed, 1));
    const U = { s: { value: 0 }, time: { value: 0 }, px: { value: 1 }, dim: { value: 1 } };
    const mat = new T.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 p1,p2,p3,p4; attribute float gold,seed; uniform float s,time,px; varying vec3 col; varying float a;
        float w(float k){ return smoothstep(0.,1.,clamp((s-k)*1.35-seed*.35,0.,1.)); }
        void main(){
          vec3 p=mix(mix(mix(mix(position,p1,w(0.)),p2,w(1.)),p3,w(2.)),p4,w(3.));
          p+=.05*vec3(sin(time+seed*40.),cos(time*.8+seed*70.),sin(time*.6+seed*90.));
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          float spark=step(.985,seed);
          gl_PointSize=px*(.5+seed*.8+spark*2.2)*(38./-mv.z);
          col=mix(mix(vec3(.12,.45,.95),vec3(.6,.9,1.),seed),vec3(1.,.72,.28),gold);
          a=(.35+.65*smoothstep(-14.,-7.,mv.z))*(.75+.25*sin(time*2.+seed*60.));
        }`,
      fragmentShader: `uniform float dim; varying vec3 col; varying float a;
        void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
          gl_FragColor=vec4(col, (exp(-d*d*9.)+.25*(1.-d))*a*dim); }`,
    });
    const cloud = new T.Points(geo, mat);
    cloud.frustumCulled = false;
    scene.add(cloud);
    const resize = () => {
      const d = Math.min(devicePixelRatio || 1, 1.75);
      gl.setPixelRatio(d); gl.setSize(innerWidth, innerHeight, false);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.px.value = d;
    };
    addEventListener('resize', resize); resize();
    let mx = 0, my = 0, cur = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    const top = (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e6) / innerHeight;
    const near = (id) => Math.min(1, Math.max(0, (0.9 - top(id)) / 0.7));
    const born = performance.now();
    let last = born;
    const root = document.documentElement;
    if (scrollY < 50) {
      root.classList.add('fx-intro');
      const show = () => root.classList.remove('fx-intro');
      setTimeout(show, 2800);
      ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach((n) => addEventListener(n, show, { once: true, passive: true }));
    }
    const tick = (now) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const tail = Math.min(1, Math.max(0, (scrollY - max + innerHeight) / innerHeight));
      const goal = Math.min(1, (now - born) / 2600) + near('types') + near('applications') + Math.max(near('conclusion'), tail);
      const k = 1 - Math.exp(-Math.min(1000, now - last) / 350); last = now;
      cur += (goal - cur) * k;
      U.s.value = cur; U.time.value = now / 1000;
      const wide = innerWidth >= 1024, reading = scrollY > innerHeight * 0.5;
      // في الواجهة يقف الجسيم بجانب العنوان، وأثناء القراءة يخفت خلف النص
      cloud.position.x += ((wide && !reading && !root.classList.contains('fx-intro') ? -3.4 : 0) - cloud.position.x) * k;
      U.dim.value += ((reading ? 0.6 : wide ? 0.95 : 0.55) - U.dim.value) * 0.05;
      cloud.rotation.y = now / 9000 + scrollY / 1400 + mx * 0.5;
      cloud.rotation.x += (my * 0.35 - cloud.rotation.x) * 0.05;
      gl.render(scene, cam);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (window.THREE) scene3d();
  else {
    const lib = document.createElement('script');
    lib.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    lib.onload = scene3d;
    document.head.append(lib);
  }

  /* 4) ألوان الخلفية تتبدل حسب القسم */
  const wash = make('div', 'fxWash');
  const colors = { hero: 'transparent', intro: '#0b2a4a80', 'scale-lab': '#1e1b4b90', types: '#3b076480', applications: '#4c051990', comparison: '#450a0a90', challenges: '#43140780', references: '#042f2e90', conclusion: '#450a0aa0' };
  const sections = Object.keys(colors).map((id) => document.getElementById(id)).filter(Boolean);

  /* 3) معرض أفقي لبطاقات الأنواع (للشاشات الكبيرة) */
  const types = document.getElementById('types'), grid = document.getElementById('typesGrid');
  let wrap, travel = 0;
  if (types && grid) { wrap = document.createElement('div'); types.before(wrap); wrap.append(types); }
  const measure = () => {
    if (!wrap) return;
    wrap.classList.remove('fx-pin'); wrap.style.height = ''; travel = 0;
    if (innerWidth < 1024) return;
    wrap.classList.add('fx-pin');
    travel = Math.max(0, grid.scrollWidth - grid.clientWidth);
    if (!travel || types.offsetHeight > innerHeight - 90) { wrap.classList.remove('fx-pin'); travel = 0; return; }
    wrap.style.height = `${types.offsetHeight + travel}px`;
  };

  let queued = false;
  const update = () => {
    queued = false;
    const y = scrollY, h = innerHeight;
    const cur = sections.filter((s) => s.getBoundingClientRect().top < h * 0.5).pop();
    wash.style.backgroundColor = cur ? colors[cur.id] : 'transparent';
    if (travel) {
      const p = Math.min(1, Math.max(0, (90 - wrap.getBoundingClientRect().top) / travel));
      grid.style.setProperty('--fx-x', `${p * travel}px`);
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measure(); queue(); });
  if (grid) new MutationObserver(() => { measure(); queue(); }).observe(grid, { childList: true });
  addEventListener('load', () => { measure(); queue(); });
  measure(); queue();

  /* 5) العناوين تظهر بهدوء */
  const titles = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('fx-title'); titles.unobserve(e.target); }
  }), { threshold: 0.6 });
  setTimeout(() => document.querySelectorAll('h1, h2').forEach((t) => titles.observe(t)), 1800);
})();
