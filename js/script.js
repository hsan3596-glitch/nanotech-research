// 1. Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
document.querySelectorAll('.mobile-link').forEach((link) => {
  link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
});

// 2. Reading Progress Bar & Scroll Reveal
const progressBar = document.getElementById('progressBar');
const revealEls = document.querySelectorAll('.reveal');
const staggerGroups = document.querySelectorAll('#typesGrid, #references > div, #challengesAccordion, #intro .grid, #conclusion .grid');
staggerGroups.forEach((group) => {
  Array.from(group.children).forEach((child, idx) => {
    child.classList.add('reveal-item');
    child.style.transitionDelay = `${Math.min(idx * 90, 540)}ms`;
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      e.target.querySelectorAll('.reveal-item').forEach((item) => item.classList.add('visible'));
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach((el) => observer.observe(el));

const itemObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal-item').forEach((el) => itemObserver.observe(el));

window.addEventListener('scroll', () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
}, { passive: true });

// 3. Hero Nanoscale Particles Canvas + Smooth Parallax
const canvas = document.getElementById('nanoCanvas');
const ctx = canvas.getContext('2d');
const heroSection = document.getElementById('hero');
let particles = [];
let scrollParallax = 0;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}

function initParticles() {
  const count = Math.min(72, Math.floor((canvas.width * canvas.height) / 14500));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 3.6,
    vx: (Math.random() - 0.5) * 0.55,
    vy: (Math.random() - 0.5) * 0.55,
    alpha: 0.25 + Math.random() * 0.7,
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 120) * 0.18})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawParticles);
}

window.addEventListener('scroll', () => {
  scrollParallax = Math.min(90, window.scrollY * 0.22);
  if (heroSection) {
    heroSection.style.backgroundPosition = `center ${scrollParallax}px`;
  }
}, { passive: true });

resizeCanvas();
initParticles();
drawParticles();
window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles();
});

// 3b. Studio 3D Star & Chain Layer (Three.js fallback-safe)
(function initStudio3D() {
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  script.async = true;
  script.onload = () => {
    try {
      if (!window.THREE) return;
      const canvas3d = document.createElement('canvas');
      canvas3d.id = 'studio3dCanvas';
      document.body.prepend(canvas3d);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.z = 9;

      const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const ambient = new THREE.AmbientLight(0x7dd3fc, 0.9);
      scene.add(ambient);
      const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
      keyLight.position.set(4, 5, 6);
      scene.add(keyLight);

      const coreGeo = new THREE.OctahedronGeometry(1.45, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.25,
        metalness: 0.85,
        wireframe: true,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      scene.add(coreMesh);

      const links = [];
      const linkGeo = new THREE.TorusGeometry(0.45, 0.11, 12, 24);
      const linkMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.3,
        metalness: 0.75,
      });

      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2;
        const link = new THREE.Mesh(linkGeo, linkMat);
        link.position.set(Math.cos(angle) * 3.8, Math.sin(angle) * 2.1, Math.sin(angle * 2) * 1.1);
        link.rotation.set(angle, angle * 0.5, 0);
        scene.add(link);
        links.push({ mesh: link, angle });
      }

      let mouseX = 0;
      let mouseY = 0;
      window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      function animate3D() {
        const scrollFactor = window.scrollY * 0.0025;
        coreMesh.rotation.x += 0.006 + scrollFactor * 0.04;
        coreMesh.rotation.y += 0.009;
        coreMesh.position.x += (mouseX * 1.2 - coreMesh.position.x) * 0.04;
        coreMesh.position.y += (-mouseY * 1.0 - coreMesh.position.y) * 0.04;

        links.forEach((item, idx) => {
          const t = item.angle + scrollFactor * (idx % 2 === 0 ? 1 : -1);
          item.mesh.position.x = Math.cos(t) * 3.8;
          item.mesh.position.y = Math.sin(t) * 2.1 + Math.sin(scrollFactor * 2 + idx) * 0.25;
          item.mesh.rotation.x += 0.015;
          item.mesh.rotation.y += 0.01;
        });

        renderer.render(scene, camera);
        requestAnimationFrame(animate3D);
      }
      animate3D();
    } catch (err) {
      // تجاهل أي فشل في WebGL دون تعطيل الصفحة
    }
  };
  document.head.appendChild(script);
})();

// 4. Interactive Nanoscale Comparator Data
const scaleData = [
  { name: 'جزيء الماء (H₂O)', nm: 0.3, label: '0.3 nm', px: 22, badge: 'أصغر من النطاق النانوي', desc: 'أصغر الوحدات الجزيئية الأساسية للحياة داخل الخلايا.' },
  { name: 'قطر شريط الحمض النووي (DNA)', nm: 2.5, label: '2.5 nm', px: 40, badge: 'ضمن النطاق النانوي', desc: 'يحمل الشيفرة الوراثية المسؤولة عن بناء الكائن الحي.' },
  { name: 'البروتينات والإنزيمات', nm: 10, label: '10 nm', px: 62, badge: 'ضمن النطاق النانوي', desc: 'تنفذ معظم الوظائف الحيوية والتفاعلات داخل الجسم.' },
  { name: 'الجسيمات النانوية العلاجية', nm: 80, label: '80 nm', px: 96, badge: 'النطاق العلاجي المثالي', desc: 'صُممت لتماثل حجم الفيروسات والبروتينات فتخترق الأنسجة وتستهدف الخلايا المصابة.' },
  { name: 'الفيروسات', nm: 120, label: '120 nm', px: 112, badge: 'قريب من النطاق النانوي', desc: 'تستغل صغر حجمها لدخول الخلايا الحية والتكاثر بداخلها.' },
  { name: 'البكتيريا', nm: 2500, label: '2,500 nm', px: 136, badge: 'مقياس ميكروي', desc: 'كائنات دقيقة وحيدة الخلية أكبر بكثير من الجسيمات النانوية.' },
  { name: 'خلية الدم الحمراء', nm: 7500, label: '7,500 nm', px: 156, badge: 'مقياس خلوي', desc: 'تنقل الأكسجين عبر الأوعية الدموية الدقيقة.' },
  { name: 'قطر شعرة الإنسان', nm: 90000, label: '90,000 nm', px: 176, badge: 'مرجع بصري كبير', desc: 'تُستخدم مرجعاً بصرياً لتوضيح صغر المقياس النانوي.' },
];

const scaleSlider = document.getElementById('scaleSlider');
const scalePills = document.getElementById('scalePills');
const scaleBars = document.getElementById('scaleBars');

function renderScale(idx) {
  const item = scaleData[idx];
  scaleSlider.value = idx;
  document.getElementById('scaleValue').textContent = item.label;
  document.getElementById('scaleName').textContent = item.name;
  document.getElementById('scaleBadge').textContent = item.badge;
  document.getElementById('scaleDesc').textContent = item.desc;

  const circle = document.getElementById('scaleCircle');
  circle.style.width = `${item.px}px`;
  circle.style.height = `${item.px}px`;
  circle.textContent = item.nm < 200 ? 'nm' : 'μm/mm';

  scalePills.querySelectorAll('button').forEach((btn, i) => {
    btn.className = i === idx
      ? 'rounded-xl bg-sky-400/25 border border-ice px-3 py-1.5 text-xs font-extrabold text-white transition'
      : 'rounded-xl bg-abyss/70 border border-sky-300/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-ice transition';
  });

  const maxLog = Math.log10(100000);
  const minLog = Math.log10(0.1);
  scaleBars.innerHTML = scaleData.map((d, i) => {
    const pct = Math.max(6, Math.min(100, ((Math.log10(d.nm) - minLog) / (maxLog - minLog)) * 100));
    const active = i === idx;
    return `
      <button onclick="renderScale(${i})" class="w-full text-right group">
        <div class="flex justify-between text-[11px] mb-1">
          <span class="${active ? 'text-ice font-bold' : 'text-slate-300 group-hover:text-ice'}">${d.name}</span>
          <span class="font-mono text-slate-400">${d.label}</span>
        </div>
        <div class="h-2 w-full rounded-full bg-navy overflow-hidden border border-sky-300/10">
          <div class="h-full rounded-full transition-all duration-500 ${active ? 'bg-gradient-to-l from-glacial to-electric' : 'bg-sky-500/45'}" style="width: ${pct}%"></div>
        </div>
      </button>
    `;
  }).join('');
}

scaleData.forEach((d, i) => {
  const btn = document.createElement('button');
  btn.textContent = d.name.split(' ')[0] + ' ' + (d.name.split(' ')[1] || '');
  btn.addEventListener('click', () => renderScale(i));
  scalePills.appendChild(btn);
});
scaleSlider.addEventListener('input', (e) => renderScale(Number(e.target.value)));
renderScale(3);

// 5. Nanoparticle Types Explorer
const nanoparticleTypes = [
  { id: 'liposomes', category: 'حاملات دهنية', name: 'الليبوسومات', subtitle: 'طبقة مزدوجة من الدهون الفوسفورية', size: '50 – 200 nm', release: 'مندمجة مع الغشاء الخلوي', desc: 'حويصلات كروية مجهرية تشبه غشاء الخلية الحيوانية، قادرة على حمل الأدوية الذائبة في الماء والدهون وتفريغها داخل الخلايا المستهدفة.', img: 'assets/images/liposomes.webp.jpg' },
  { id: 'polymeric', category: 'بوليمرات حيوية', name: 'البوليمرات النانوية', subtitle: 'إفراز بطيء ومنظم للدواء', size: '30 – 180 nm', release: 'تحلل حيوي تدريجي', desc: 'تُصنع من بوليمرات حيوية قابلة للتحلل داخل الجسم دون مخلفات سامة، وتُعد مثالية لعلاج الأمراض المزمنة وتقليل تكرار الجرعات.', img: 'assets/images/polymeric.webp.jpg' },
  { id: 'gold', category: 'معادن نانوية', name: 'الجسيمات الذهبية', subtitle: 'العلاج الضوئي الحراري للأورام', size: '15 – 100 nm', release: 'تحفيز ليزري موضعي', desc: 'تمتص ضوء الليزر القريب من الأشعة تحت الحمراء وتحوله إلى حرارة موضعية تدمر الخلايا السرطانية المجاورة بدقة.', img: 'assets/images/gold-np.webp.jpg' },
  { id: 'quantum', category: 'تشخيص وتصوير', name: 'النقاط الكمومية', subtitle: 'بلورات مضيئة للتصوير الخلوي', size: '2 – 12 nm', release: 'وميض ضوئي مستقر', desc: 'بلورات شبه موصلة بالغة الصغر تصدر إشارات ضوئية واضحة تساعد الجراحين والباحثين على تحديد حدود الأورام بدقة عالية.', img: 'assets/images/quantum-dots.webp.jpg' },
  { id: 'magnetic', category: 'توجيه مغناطيسي', name: 'الجسيمات المغناطيسية', subtitle: 'نواة أكسيد الحديد (Fe₃O₄)', size: '10 – 100 nm', release: 'تحكم بمجال مغناطيسي', desc: 'تُوجّه خارجياً بواسطة مجال مغناطيسي نحو موقع الإصابة وتُستخدم أيضاً كعوامل تباين في التصوير بالرنين المغناطيسي.', img: 'assets/images/magnetic-np.webp.jpg' },
  { id: 'dendrimers', category: 'بوليمرات حيوية', name: 'الجسيمات المتشعبة (Dendrimers)', subtitle: 'بنية شجرية متناهية الدقة', size: '2 – 15 nm', release: 'ارتباط متعدد المواقع', desc: 'جزيئات نانوية متفرعة كالأشجار تسمح بتحميل الدواء ومجسات الاستهداف والأجسام المضادة على سطح واحد بدقة هندسية.', img: 'assets/images/dendrimers.webp.jpg' },
  { id: 'sln', category: 'حاملات دهنية', name: 'الدهون النانوية الصلبة (SLN)', subtitle: 'ثبات عالٍ وحماية للدواء', size: '50 – 250 nm', release: 'إفراز مستدام محمي', desc: 'مصفوفات دهنية صلبة في درجة حرارة الجسم توفر حماية فائقة للمواد الحساسة وتقلل الأكسدة والتحلل المبكر.', img: 'assets/images/sln.webp.jpg' },
];

const typeFilters = document.getElementById('typeFilters');
const typesGrid = document.getElementById('typesGrid');
const categories = ['الكل', ...new Set(nanoparticleTypes.map((t) => t.category))];
let activeCategory = 'الكل';

function renderTypeFilters() {
  typeFilters.innerHTML = categories.map((cat) => `
    <button onclick="selectCategory('${cat}')" class="rounded-xl px-3.5 py-1.5 text-xs font-bold border transition ${
      activeCategory === cat ? 'bg-sky-400/25 border-ice text-white' : 'bg-midnight/70 border-sky-300/15 text-slate-300 hover:text-ice'
    }">${cat}</button>
  `).join('');
}

function selectCategory(cat) {
  activeCategory = cat;
  renderTypeFilters();
  renderTypesGrid();
}

function renderTypesGrid() {
  const list = activeCategory === 'الكل' ? nanoparticleTypes : nanoparticleTypes.filter((t) => t.category === activeCategory);
  typesGrid.innerHTML = list.map((item) => `
    <article onclick="openTypeModal('${item.id}')" class="glass-card luxury-sheen cursor-pointer rounded-3xl p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-full bg-sky-400/15 px-3 py-1 text-[11px] font-bold text-ice">${item.category}</span>
          <span class="font-mono text-xs text-slate-400">${item.size}</span>
        </div>
        <div class="micro-frame my-5 h-44 overflow-hidden">
          <img src="${item.img}" alt="${item.name}" class="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
        </div>
        <h3 class="text-xl font-black text-white">${item.name}</h3>
        <div class="text-xs font-semibold text-glacial mt-0.5">${item.subtitle}</div>
        <p class="mt-3 text-sm text-slate-300 leading-relaxed">${item.desc}</p>
      </div>
      <div class="mt-5 pt-3 border-t border-sky-300/10 flex items-center justify-between text-xs font-bold text-ice">
        <span>عرض التفاصيل العلمية</span>
        <span>←</span>
      </div>
    </article>
  `).join('');
}

const modal = document.getElementById('detailModal');
function openTypeModal(id) {
  const item = nanoparticleTypes.find((t) => t.id === id);
  if (!item) return;
  document.getElementById('modalCategory').textContent = item.category;
  document.getElementById('modalTitle').textContent = item.name;
  document.getElementById('modalSvg').innerHTML = `<img src="${item.img}" alt="${item.name}" class="max-h-64 w-full rounded-xl object-contain" />`;
  document.getElementById('modalDesc').textContent = item.desc;
  document.getElementById('modalSpecs').innerHTML = `
    <div class="rounded-xl bg-abyss/80 p-3 border border-sky-300/15"><div class="text-slate-400">الحجم التقريبي</div><div class="mt-1 font-mono font-bold text-ice">${item.size}</div></div>
    <div class="rounded-xl bg-abyss/80 p-3 border border-sky-300/15"><div class="text-slate-400">آلية العمل</div><div class="mt-1 font-bold text-white">${item.release}</div></div>
  `;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
document.getElementById('closeModal').addEventListener('click', () => { modal.classList.add('hidden'); modal.classList.remove('flex'); });
modal.addEventListener('click', (e) => { if (e.target === modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); } });

renderTypeFilters();
renderTypesGrid();

// 6. Medical Applications Tabs
const appsData = [
  { title: 'علاج السرطان', stat: 'استهداف موجه للورم', img: 'assets/images/cancer-therapy.jpg', summary: 'تغليف العقاقير الكيميائية داخل نواقل نانوية ترتبط بمستقبلات الخلايا السرطانية فقط، مما يرفع التركيز داخل الورم ويقلل تساقط الشعر والسمية العامة.', points: ['تراكم انتقائي داخل الأوعية المتشعبة للورم', 'إطلاق دوائي يستجيب لحموضة البيئة السرطانية', 'إمكانية الدمج مع العلاج الضوئي الحراري'] },
  { title: 'الجهاز العصبي', stat: 'عبور الحاجز الدموي الدماغي', img: 'assets/images/brain-barrier.jpg', summary: 'تطوير جسيمات نانوية مصممة لعبور الحاجز الدموي الدماغي (BBB) بأمان لإيصال أدوية الزهايمر وباركنسون وأورام الدماغ.', points: ['حماية الجزيئات العصبية من التحلل السريع', 'تقليل الجرعات المطلوبة للوصول للدماغ', 'دعم التصوير التشخيصي الدقيق'] },
  { title: 'مقاومة البكتيريا', stat: 'آليات متعددة ضد الميكروبات', img: 'assets/images/bacteria-sem.jpg', summary: 'استخدام الفضة النانوية والمواد المضادة للميكروبات لتعطيل جدران البكتيريا المقاومة للمضادات الحيوية وتسريع التئام الحروق والجروح.', points: ['صعوبة تطوير مقاومة بكتيرية سريعة', 'ضمادات طبية ذكية مانعة للعدوى', 'تعقيم الأسطح والأدوات الطبية'] },
  { title: 'أمراض القلب', stat: 'إذابة دقيقة للجلطات', img: 'assets/images/heart-stent.jpg', summary: 'توجيه الإنزيمات المذيبة للجلطات نحو الانسدادات الشريانية وطلاء الدعامات القلبية لتقليل احتمالية عودة التضيق.', points: ['خفض خطر النزيف الجهازي', 'تحسين ثبات الدعامات الوعائية', 'رصد الالتهابات الوعائية المبكرة'] },
  { title: 'اللقاحات الحديثة', stat: 'نواقل دهنية (LNP)', img: 'assets/images/mrna-lnp.jpg', summary: 'تعتمد لقاحات الحمض النووي الريبي المرسال (mRNA) على جسيمات دهنية نانوية لحماية المادة الوراثية وإيصالها لتحفيز الاستجابة المناعية.', points: ['حماية mRNA من الإنزيمات المحللة', 'تحفيز مناعي خلطي وخلوي فعال', 'مرونة عالية في تحديث اللقاحات'] },
];

const appTabs = document.getElementById('appTabs');
const appPanel = document.getElementById('appPanel');

function renderAppTab(idx) {
  const item = appsData[idx];
  appTabs.querySelectorAll('button').forEach((b, i) => {
    b.className = i === idx ? 'rounded-xl bg-gradient-to-l from-glacial to-electric px-4 py-2 text-xs font-extrabold text-abyss transition' : 'rounded-xl bg-abyss/70 border border-sky-300/15 px-4 py-2 text-xs font-bold text-slate-300 hover:text-ice transition';
  });
  appPanel.innerHTML = `
    <div class="lg:col-span-6 space-y-4">
      <div class="inline-flex items-center gap-2 rounded-full bg-sky-400/15 px-3 py-1 text-xs font-bold text-ice"><span>${item.stat}</span></div>
      <h3 class="text-2xl font-black text-white">${item.title}</h3>
      <p class="text-sm sm:text-base leading-relaxed text-slate-300">${item.summary}</p>
      <div class="rounded-2xl bg-abyss/75 p-4 border border-sky-300/15 space-y-2.5">
        <div class="text-xs font-extrabold text-glacial">أبرز المميزات السريرية:</div>
        ${item.points.map((pt) => `<div class="flex items-start gap-2.5 text-sm text-slate-200"><span class="text-ice font-black">•</span><span>${pt}</span></div>`).join('')}
      </div>
    </div>
    <div class="lg:col-span-6"><div class="micro-frame h-64 sm:h-72 overflow-hidden"><img src="${item.img}" alt="${item.title}" class="h-full w-full object-cover transition-transform duration-700 hover:scale-105" /></div></div>
  `;
}

appsData.forEach((a, i) => {
  const btn = document.createElement('button');
  btn.textContent = a.title;
  btn.addEventListener('click', () => renderAppTab(i));
  appTabs.appendChild(btn);
});
renderAppTab(0);

// 7. Interactive Comparison Lab (SVG Chart)
const metrics = [
  { label: 'دقة الاستهداف', conv: 25, nano: 92, active: true },
  { label: 'تقليل الآثار الجانبية', conv: 30, nano: 85, active: true },
  { label: 'التوافر الحيوي', conv: 40, nano: 88, active: true },
  { label: 'عبور الحواجز', conv: 20, nano: 90, active: true },
  { label: 'الثيرانوستيكس', conv: 15, nano: 95, active: true },
];
let showConventional = true;
const chartSvg = document.getElementById('comparisonChart');
const metricToggles = document.getElementById('metricToggles');

function renderComparisonChart() {
  const activeMetrics = metrics.filter((m) => m.active);
  const barGroupWidth = 640 / Math.max(1, activeMetrics.length);
  let svgContent = `
    <line x1="40" y1="280" x2="620" y2="280" stroke="rgba(125,211,252,0.3)" stroke-width="1.5"/>
    <text x="580" y="24" fill="#bae6fd" font-size="12" font-weight="bold">■ العلاج النانوي الموجه</text>
    ${showConventional ? '<text x="430" y="24" fill="#94a3b8" font-size="12" font-weight="bold">■ العلاج التقليدي</text>' : ''}
  `;
  activeMetrics.forEach((m, i) => {
    const baseX = i * barGroupWidth + barGroupWidth * 0.5;
    const nanoH = (m.nano / 100) * 210;
    const convH = (m.conv / 100) * 210;
    if (showConventional) {
      svgContent += `
        <rect x="${baseX - 30}" y="${280 - convH}" width="24" height="${convH}" rx="5" fill="#64748b" opacity="0.85"/>
        <text x="${baseX - 18}" y="${273 - convH}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="bold">${m.conv}%</text>
        <rect x="${baseX + 2}" y="${280 - nanoH}" width="24" height="${nanoH}" rx="5" fill="#38bdf8"/>
        <text x="${baseX + 14}" y="${273 - nanoH}" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="bold">${m.nano}%</text>
      `;
    } else {
      svgContent += `<rect x="${baseX - 18}" y="${280 - nanoH}" width="36" height="${nanoH}" rx="6" fill="#38bdf8"/><text x="${baseX}" y="${273 - nanoH}" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="bold">${m.nano}%</text>`;
    }
    svgContent += `<text x="${baseX}" y="306" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="bold">${m.label}</text>`;
  });
  chartSvg.innerHTML = svgContent;
}

function renderMetricToggles() {
  metricToggles.innerHTML = metrics.map((m, i) => `
    <button onclick="toggleMetric(${i})" class="w-full flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
      m.active ? 'border-ice/40 bg-sky-400/15 text-white' : 'border-slate-700 bg-abyss/50 text-slate-500'
    }"><span>${m.label}</span><span class="font-mono text-ice">${m.nano}% مقابل ${m.conv}%</span></button>
  `).join('');
}

function toggleMetric(i) {
  if (metrics[i].active && metrics.filter((m) => m.active).length === 1) return;
  metrics[i].active = !metrics[i].active;
  renderMetricToggles();
  renderComparisonChart();
}

document.getElementById('btnBoth').addEventListener('click', (e) => { showConventional = true; e.target.className = 'rounded-lg bg-sky-400/20 px-3 py-1.5 text-ice'; document.getElementById('btnNanoOnly').className = 'rounded-lg px-3 py-1.5 text-slate-300 hover:text-white'; renderComparisonChart(); });
document.getElementById('btnNanoOnly').addEventListener('click', (e) => { showConventional = false; e.target.className = 'rounded-lg bg-sky-400/20 px-3 py-1.5 text-ice'; document.getElementById('btnBoth').className = 'rounded-lg px-3 py-1.5 text-slate-300 hover:text-white'; renderComparisonChart(); });

renderMetricToggles();
renderComparisonChart();

// 7b. Dose & Toxicity Simulator
const targetSlider = document.getElementById('targetSlider');
function updateSimulator(val) {
  const target = Number(val);
  document.getElementById('simTargetVal').textContent = `${target}%`;
  document.getElementById('simTumorVal').textContent = `${Math.min(99, Math.round(28 + target * 0.72))}%`;
  document.getElementById('simToxVal').textContent = `${Math.max(5, Math.round(92 - target * 0.84))}%`;
  document.getElementById('simBadge').textContent = target >= 80 ? 'استهداف موجه عالٍ جداً' : target >= 50 ? 'استهداف متوسط' : 'تقليدي (انتشار واسع)';
}
targetSlider.addEventListener('input', (e) => updateSimulator(e.target.value));
updateSimulator(targetSlider.value);

// 7c. Student Self-Test Quiz
const quizQuestions = [
  { q: 'كم يساوي النانومتر الواحد؟', options: ['جزء من مليون متر', 'جزء من مليار متر (10⁻⁹)', 'جزء من ألف متر'], answer: 1 },
  { q: 'ما الخاصية المميزة لمفهوم الثيرانوستيكس؟', options: ['الجمع بين التشخيص والعلاج', 'زيادة سمية العلاج الكيميائي', 'إلغاء الحاجة للتصوير'], answer: 0 },
  { q: 'أي جسيم نانوي يعتمد على طبقة دهنية مزدوجة؟', options: ['النقاط الكمومية', 'الليبوسومات', 'الجسيمات المغناطيسية'], answer: 1 },
];
const quizState = [null, null, null];
const quizContainer = document.getElementById('quizContainer');

function renderQuiz() {
  let score = 0;
  quizContainer.innerHTML = quizQuestions.map((item, qi) => {
    const picked = quizState[qi];
    if (picked === item.answer) score++;
    return `
      <div class="rounded-2xl bg-abyss/75 p-4 border border-sky-300/15 space-y-3">
        <div class="text-sm font-extrabold text-white">${qi + 1}. ${item.q}</div>
        <div class="space-y-2">
          ${item.options.map((opt, oi) => {
            let cls = 'border-sky-300/15 bg-navy/70 text-slate-200 hover:border-ice/50';
            if (picked !== null) {
              if (oi === item.answer) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-200 font-bold';
              else if (oi === picked) cls = 'border-rose-400 bg-rose-500/20 text-rose-200';
            }
            return `<button onclick="answerQuiz(${qi},${oi})" class="w-full text-right rounded-xl border px-3 py-2 text-xs transition ${cls}">${opt}</button>`;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('quizScore').textContent = `النتيجة: ${score} / ${quizQuestions.length}`;
}

function answerQuiz(qi, oi) { quizState[qi] = oi; renderQuiz(); }
renderQuiz();

// 8. Challenges Accordion
const challenges = [
  { title: '1. السمية النانوية وتراكم المواد', body: 'قد تتراكم بعض الجسيمات غير القابلة للتحلل الحيوي في الكبد والطحال والرئتين، لذا تُجرى اختبارات سمية صارمة للتأكد من التخلص الآمن منها.' },
  { title: '2. ارتفاع تكلفة التصنيع والتطوير', body: 'تتطلب النواقل النانوية معايير تصنيع دقيقة ومختبرات متقدمة، مما يجعل تكلفتها الأولية أعلى مقارنة بالأدوية التقليدية.' },
  { title: '3. التحديات التنظيمية والرقابية', body: 'تعمل الهيئات الصحية على تحديث الأطر التنظيمية لمواكبة الابتكار السريع وضمان سلامة المرضى قبل التوسع التجاري.' },
  { title: '4. التوافق مع الجهاز المناعي', body: 'قد يتعرف الجهاز المناعي على الجسيمات كأجسام غريبة، ويُعالج ذلك بتغليفها بمواد متوافقة حيوياً لإطالة فترة بقائها.' },
];

const accordion = document.getElementById('challengesAccordion');
accordion.innerHTML = challenges.map((c, i) => `
  <div class="glass-card rounded-2xl overflow-hidden">
    <button onclick="toggleAccordion(${i})" class="w-full flex items-center justify-between gap-3 px-5 py-4 text-right text-sm sm:text-base font-extrabold text-white hover:text-ice transition">
      <span>${c.title}</span><span id="accIcon-${i}" class="text-ice transition-transform duration-200">${i === 0 ? '−' : '+'}</span>
    </button>
    <div id="accBody-${i}" class="${i === 0 ? 'block' : 'hidden'} px-5 pb-4 text-sm text-slate-300 leading-relaxed border-t border-sky-300/10 pt-3">${c.body}</div>
  </div>
`).join('');

function toggleAccordion(i) {
  const body = document.getElementById(`accBody-${i}`);
  const icon = document.getElementById(`accIcon-${i}`);
  const isOpen = !body.classList.contains('hidden');
  body.classList.toggle('hidden');
  icon.textContent = isOpen ? '+' : '−';
}