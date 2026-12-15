/* ═══════════════════════════════════════════
   publik.js — Portfolio 3D Book Interactions & Real-Book Pagination
   Pure JS, no Jinja tags. Data comes from window.PD.
   ═══════════════════════════════════════════ */

(function () {
  'use strict';

  // ═══════ STATE ═══════
  var state = {
    isOpen: false,
    currentPage: 0,
    isAnimating: false
  };

  var bookPages = [];
  var chapterStartPage = {};

  // ═══════ DOM ═══════
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage');
  var bookAssembly = $('bookAssembly');
  var bookCoverLeaf = $('bookCoverLeaf');
  var bookLeftPages = $('bookLeftPages');
  var bookRightPages = $('bookRightPages');
  var pageLeft = $('pageLeft');
  var pageRight = $('pageRight');
  var pageFlipSheet = $('pageFlipSheet');
  var closeBookBtn = $('closeBookBtn');
  var chapterNav = $('chapterNav');
  var statusText = $('statusText');

  // ═══════ DATA ═══════
  var hasGsap = typeof window.gsap !== 'undefined';
  if (!hasGsap) {
    document.body.classList.add('no-gsap');
  }
  var PD = window.PD || { profile: {}, educations: [], certificates: [], skills: [], experiences: [], projects: [], documentations: [] };
  var p = PD.profile || {};
  var sectionOrder = ['profil', 'keahlian', 'pengalaman', 'proyek', 'dokumentasi', 'kontak'];

  // ═══════ HELPERS ═══════
  function isMobile() {
    return window.innerWidth < 768;
  }

  function isFinePointer() {
    return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>')
      .replace(/\r/g, '');
  }

  // ═══════ SVG ICONS ═══════
  var icons = {
    github: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    linkedin: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>',
    instagram: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    twitter: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M4 4l11.733 16H20L8.267 4z"/><path d="M4 20l6.768-6.768M20 4l-6.768 6.768"/></svg>',
    globe: '<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    mail: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    phone: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    location: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    download: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    building: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>',
    award: '<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    gradcap: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    external: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    code: '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    cloud_upload: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>',
    send: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
    folder: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    camera: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    user: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    briefcase: '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    chevronRight: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
    chevronLeft: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>'
  };

  // ═══════ ATOMIC BLOCKS PER CHAPTER ═══════
  function getChapterBlocks() {
    var groups = [];

    // 1. Profil (Volume I)
    var bioHtml = '<div class="profile-hero">';
    if (p.avatar_url) {
      bioHtml += '<div class="profile-photo-col"><img src="' + p.avatar_url + '" alt="' + esc(p.full_name) + '" class="profile-avatar"/></div>';
    }
    bioHtml += '<div class="profile-text-col">';
    bioHtml += '<h2 class="page-title" style="margin-bottom:2px;">' + esc(p.full_name) + '</h2>';
    bioHtml += '<div class="profile-subtitle">' + esc(p.title) + '</div>';
    bioHtml += '<p class="profile-bio-text">' + esc(p.bio) + '</p>';
    bioHtml += '</div></div>';

    var metaHtml = '<div style="margin-top:14px;"><div class="page-heading">' + icons.globe + ' Kontak Cepat</div><div class="page-body">';
    if (p.show_email && p.email) metaHtml += '<div class="meta-line"><span class="meta-label">' + icons.mail + ' Email</span><span>' + esc(p.email) + '</span></div>';
    if (p.show_phone && p.phone) metaHtml += '<div class="meta-line"><span class="meta-label">' + icons.phone + ' Telepon</span><span>' + esc(p.phone) + '</span></div>';
    if (p.show_location && p.location) metaHtml += '<div class="meta-line"><span class="meta-label">' + icons.location + ' Lokasi</span><span>' + esc(p.location) + '</span></div>';
    metaHtml += '</div></div>';

    var socialHtml = '<div style="margin-top:10px;">';
    socialHtml += '<div class="book-social">';
    if (p.github && p.show_github) socialHtml += '<a href="' + p.github + '" target="_blank" rel="noopener noreferrer">' + icons.github + ' GitHub</a>';
    if (p.linkedin && p.show_linkedin) socialHtml += '<a href="' + p.linkedin + '" target="_blank" rel="noopener noreferrer">' + icons.linkedin + ' LinkedIn</a>';
    if (p.instagram && p.show_instagram) socialHtml += '<a href="' + p.instagram + '" target="_blank" rel="noopener noreferrer">' + icons.instagram + ' Instagram</a>';
    if (p.twitter && p.show_twitter) socialHtml += '<a href="' + p.twitter + '" target="_blank" rel="noopener noreferrer">' + icons.twitter + ' Twitter/X</a>';
    if (p.show_website && p.website) socialHtml += '<a href="' + p.website + '" target="_blank" rel="noopener noreferrer">' + icons.globe + ' Website</a>';
    socialHtml += '</div>';
    if (p.resume_url && p.show_resume) {
      socialHtml += '<div style="margin-top:12px;"><a href="' + p.resume_url + '" target="_blank" rel="noopener noreferrer" class="btn-primary">' + icons.download + ' Unduh CV</a></div>';
    }
    socialHtml += '</div>';

    groups.push({
      sectionId: 'profil',
      registerChapter: true,
      heading: '<div class="page-heading">' + icons.user + ' Volume I: Profil</div>',
      contHeading: '<div class="page-heading">' + icons.user + ' Volume I: Profil (Lanjutan)</div>',
      blocks: [bioHtml, metaHtml, socialHtml]
    });

    // 2. Pendidikan & Sertifikat (Volume II, still under 'profil' chapter)
    var eduBlocks = [];
    eduBlocks.push('<h2 class="page-title" style="font-size:20px;">Pendidikan</h2>');
    if (!PD.educations.length) {
      eduBlocks.push('<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada data pendidikan.</p>');
    } else {
      PD.educations.forEach(function (edu) {
        eduBlocks.push(
          '<div class="timeline-entry"><div class="timeline-period">' + icons.gradcap + ' ' + esc(edu.period) + '</div>' +
          '<div class="timeline-role">' + esc(edu.degree) + (edu.major ? ' · ' + esc(edu.major) : '') + '</div>' +
          '<div class="timeline-company">' + icons.building + ' ' + esc(edu.institution) + '</div></div>'
        );
      });
    }
    eduBlocks.push('<h2 class="page-title" style="font-size:20px;margin-top:14px;">Sertifikat</h2>');
    if (!PD.certificates.length) {
      eduBlocks.push('<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada sertifikat.</p>');
    } else {
      PD.certificates.forEach(function (cert) {
        eduBlocks.push(
          '<div class="timeline-entry"><div class="timeline-period">' + icons.award + ' ' + esc(cert.period) + '</div>' +
          '<div class="timeline-role" style="font-size:13px;">' + esc(cert.degree) + '</div></div>'
        );
      });
    }
    groups.push({
      sectionId: 'profil',
      registerChapter: false,
      heading: '<div class="page-heading">' + icons.gradcap + ' Volume II: Pendidikan & Sertifikat</div>',
      contHeading: '<div class="page-heading">' + icons.gradcap + ' Volume II: Pendidikan (Lanjutan)</div>',
      blocks: eduBlocks
    });

    // 3. Keahlian (Volume III)
    var skillBlocks = ['<h2 class="page-title">Keahlian Utama</h2>'];
    var cats = [];
    PD.skills.forEach(function (s) { if (cats.indexOf(s.category) === -1) cats.push(s.category); });
    if (!cats.length) {
      skillBlocks.push('<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada data keahlian.</p>');
    } else {
      cats.forEach(function (cat) {
        var b = '<div style="margin-bottom:12px;"><div class="meta-label" style="margin-bottom:6px;">' + icons.code + ' ' + esc(cat) + '</div><div>';
        PD.skills.forEach(function (s) {
          if (s.category !== cat) return;
          var iconHtml = '';
          if (s.icon && (/^https?:\/\//i.test(s.icon) || s.icon.indexOf('/') === 0)) {
            iconHtml = '<img class="skill-icon" src="' + esc(s.icon) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
          } else if (s.icon && icons[s.icon]) {
            iconHtml = icons[s.icon];
          }
          b += '<span class="skill-tag">' + iconHtml + esc(s.name) + '</span>';
        });
        b += '</div></div>';
        skillBlocks.push(b);
      });
    }
    groups.push({
      sectionId: 'keahlian',
      registerChapter: true,
      heading: '<div class="page-heading">' + icons.code + ' Volume III: Keahlian</div>',
      contHeading: '<div class="page-heading">' + icons.code + ' Volume III: Keahlian (Lanjutan)</div>',
      blocks: skillBlocks
    });

    // 4. Pengalaman (Volume IV)
    var expBlocks = ['<h2 class="page-title">Pengalaman Kerja</h2>'];
    if (!PD.experiences.length) {
      expBlocks.push('<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada pengalaman kerja.</p>');
    } else {
      PD.experiences.forEach(function (exp) {
        expBlocks.push(
          '<div class="timeline-entry"><div class="timeline-period">' + icons.briefcase + ' ' + esc(exp.period) + ' · ' + esc(exp.category) + '</div>' +
          '<div class="timeline-role">' + esc(exp.position) + '</div>' +
          '<div class="timeline-company">' + icons.building + ' ' + esc(exp.company) + '</div>' +
          '<p style="font-size:12px;line-height:1.55;margin-bottom:0;">' + esc(exp.description) + '</p></div>'
        );
      });
    }
    groups.push({
      sectionId: 'pengalaman',
      registerChapter: true,
      heading: '<div class="page-heading">' + icons.briefcase + ' Volume IV: Pengalaman</div>',
      contHeading: '<div class="page-heading">' + icons.briefcase + ' Volume IV: Pengalaman (Lanjutan)</div>',
      blocks: expBlocks
    });

    // 5. Proyek (Volume V) — all visible projects paginated naturally
    var projBlocks = ['<h2 class="page-title">Karya Pilihan</h2>'];
    if (!PD.projects.length) {
      projBlocks.push('<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada proyek.</p>');
    } else {
      PD.projects.forEach(function (proj) {
        var pb = '<div class="project-item">';
        pb += '<div class="project-media">';
        if (proj.image_url) {
          pb += '<img src="' + proj.image_url + '" alt="' + esc(proj.title) + '" class="project-img">';
        } else {
          pb += '<div class="project-img no-img">' + icons.folder + ' <span style="margin-left:6px;">Tanpa Gambar</span></div>';
        }
        pb += '</div>';
        pb += '<div class="project-info">';
        pb += '<div class="timeline-period">' + icons.folder + ' ' + esc(proj.category) + '</div>';
        pb += '<div class="timeline-role">' + esc(proj.title) + '</div>';
        pb += '<p class="project-desc">' + esc((proj.description || '').substring(0, 120)) + '</p>';
        pb += '<div class="project-actions">';
        pb += '<a href="' + proj.detail_url + '" class="btn-primary">Lihat Detail</a>';
        if (proj.demo_url) pb += '<a href="' + proj.demo_url + '" target="_blank" rel="noopener noreferrer" class="btn-outline">' + icons.external + ' Demo</a>';
        if (proj.github_url) pb += '<a href="' + proj.github_url + '" target="_blank" rel="noopener noreferrer" class="btn-outline">' + icons.github + ' Repo</a>';
        pb += '</div></div></div>';
        projBlocks.push(pb);
      });
    }
    groups.push({
      sectionId: 'proyek',
      registerChapter: true,
      heading: '<div class="page-heading">' + icons.folder + ' Volume V: Proyek</div>',
      contHeading: '<div class="page-heading">' + icons.folder + ' Volume V: Proyek (Lanjutan)</div>',
      blocks: projBlocks
    });

    // 6. Kontak (Volume VI) — Form page + Channels page
    var formBlock =
      '<h2 class="page-title">Kirim Pesan</h2>' +
      '<div class="page-body">' +
      '<p style="margin-bottom:10px;color:var(--ink-light);">Ada pertanyaan atau tawaran kerja sama? Tulis pesan di bawah ini.</p>' +
      '<div id="contactAlert" class="form-alert" role="status"></div>' +
      '<form id="publicContactForm" class="book-form">' +
      '<div class="form-group"><label for="sender_name">' + icons.user + ' Nama</label><input type="text" id="sender_name" required placeholder="Nama Anda"></div>' +
      '<div class="form-group"><label for="sender_email">' + icons.mail + ' Email</label><input type="email" id="sender_email" required placeholder="email@example.com"></div>' +
      '<div class="form-group"><label for="subject">' + icons.folder + ' Subjek</label><input type="text" id="subject" placeholder="Topik pesan"></div>' +
      '<div class="form-group"><label for="message_content">' + icons.send + ' Pesan</label><textarea id="message_content" rows="2" required placeholder="Tulis pesan Anda di sini..."></textarea></div>' +
      '<button type="submit" class="btn-primary" id="submitContactBtn" style="width:100%;">' + icons.send + ' Kirim Pesan</button>' +
      '</form></div>';

    groups.push({
      sectionId: 'kontak',
      registerChapter: true,
      heading: '<div class="page-heading">' + icons.mail + ' Volume VII: Kontak</div>',
      contHeading: '<div class="page-heading">' + icons.mail + ' Volume VII: Kontak (Lanjutan)</div>',
      blocks: [formBlock]
    });

    var channelBlock = '<h2 class="page-title" style="font-size:20px;">Hubungi Saya</h2><div class="page-body"><div style="margin-bottom:12px;">';
    if (p.show_email && p.email) channelBlock += '<div class="meta-line"><span class="meta-label">' + icons.mail + ' Email</span><span>' + esc(p.email) + '</span></div>';
    if (p.show_phone && p.phone) channelBlock += '<div class="meta-line"><span class="meta-label">' + icons.phone + ' Telepon</span><span>' + esc(p.phone) + '</span></div>';
    if (p.show_location && p.location) channelBlock += '<div class="meta-line"><span class="meta-label">' + icons.location + ' Lokasi</span><span>' + esc(p.location) + '</span></div>';
    channelBlock += '</div><div class="book-social">';
    if (p.github && p.show_github) channelBlock += '<a href="' + p.github + '" target="_blank" rel="noopener noreferrer">' + icons.github + ' GitHub</a>';
    if (p.linkedin && p.show_linkedin) channelBlock += '<a href="' + p.linkedin + '" target="_blank" rel="noopener noreferrer">' + icons.linkedin + ' LinkedIn</a>';
    if (p.instagram && p.show_instagram) channelBlock += '<a href="' + p.instagram + '" target="_blank" rel="noopener noreferrer">' + icons.instagram + ' Instagram</a>';
    channelBlock += '</div>';
    channelBlock += '<div class="editorial-note"><p style="font-family:\'Playfair Display\',serif;font-style:italic;font-size:13px;color:var(--ink-light);line-height:1.6;margin:0;">"Setiap kolaborasi dimulai dari satu percakapan yang baik."</p></div></div>';

    groups.push({
      sectionId: 'kontak',
      registerChapter: false,
      heading: '<div class="page-heading">' + icons.globe + ' Saluran Lain</div>',
      contHeading: '<div class="page-heading">' + icons.globe + ' Saluran Lain</div>',
      blocks: [channelBlock]
    });

    return groups;
  }

  // ═══════ REAL-BOOK PAGINATION ENGINE ═══════
  function getPageMetrics() {
    var cs = getComputedStyle(pageLeft);
    var padX = (parseFloat(cs.paddingLeft) || 18) + (parseFloat(cs.paddingRight) || 18);
    var padY = (parseFloat(cs.paddingTop) || 18) + (parseFloat(cs.paddingBottom) || 14);
    var pageW = bookAssembly.clientWidth || 340;
    var pageH = bookAssembly.clientHeight || 500;
    var footerReserve = isMobile() ? 66 : 42;
    return {
      width: Math.max(200, pageW - padX - 2),
      maxH: Math.max(160, pageH - padY - footerReserve - 4)
    };
  }

  function buildBookPages() {
    var metrics = getPageMetrics();
    var measureBox = document.createElement('div');
    measureBox.className = 'page-measure-box page-body-area';
    measureBox.style.width = metrics.width + 'px';
    document.body.appendChild(measureBox);

    bookPages = [];
    chapterStartPage = {};

    var groups = getChapterBlocks();
    groups.forEach(function (group) {
      if (group.sectionId === 'kontak' && chapterStartPage.dokumentasi === undefined) {
        buildDocumentationPages();
      }

      if (group.registerChapter && chapterStartPage[group.sectionId] === undefined) {
        chapterStartPage[group.sectionId] = bookPages.length;
      }

      var currentHtml = group.heading;
      var blockCount = 0;

      group.blocks.forEach(function (blockHtml) {
        var candidate = currentHtml + blockHtml;
        measureBox.innerHTML = candidate;

        if (blockCount > 0 && measureBox.scrollHeight > metrics.maxH) {
          bookPages.push({ sectionId: group.sectionId, html: currentHtml });
          currentHtml = group.contHeading + blockHtml;
          blockCount = 1;
        } else {
          currentHtml = candidate;
          blockCount += 1;
        }
      });

      if (blockCount > 0) {
        bookPages.push({ sectionId: group.sectionId, html: currentHtml });
      }
    });

    measureBox.remove();
  }

  // ═══════ DOCUMENTATION PHOTO-ALBUM COLLAGE PAGES ═══════
  function buildDocumentationPages() {
    chapterStartPage.dokumentasi = bookPages.length;
    var docs = PD.documentations || [];

    if (!docs.length) {
      bookPages.push({
        sectionId: 'dokumentasi',
        html: '<div class="page-heading">' + icons.camera + ' Volume VI: Dokumentasi</div>' +
          '<h2 class="page-title">Dokumentasi</h2>' +
          '<p style="font-style:italic;color:var(--ink-lighter);font-size:13px;">Belum ada dokumentasi yang ditambahkan.</p>'
      });
      return;
    }

    docs.forEach(function (doc, dIdx) {
      var supportPhotos = doc.photos || [];
      var firstSupport = supportPhotos.slice(0, 3);
      var firstCount = 1 + firstSupport.length;
      var isMainPortrait = doc.orientasi_utama === 'portrait';
      var firstLayout = firstCount === 1
        ? ('album-single' + (isMainPortrait ? ' is-portrait' : ' is-landscape'))
        : (firstCount === 2
          ? (isMainPortrait ? 'album-2-port' : 'album-2-land')
          : (firstCount === 3
            ? (isMainPortrait ? 'album-3-hero-port' : 'album-3-hero-land')
            : (isMainPortrait ? 'album-4-hero-port' : 'album-4-hero-land')));

      var mainOrientClass = isMainPortrait ? 'is-portrait' : 'is-landscape';
      var firstTilesHtml =
        '<div class="album-tile album-tile-main ' + mainOrientClass + '" data-doc-idx="' + dIdx + '" data-photo-idx="0" role="button" tabindex="0" aria-label="Perbesar foto utama dokumentasi">' +
        '<div class="album-photo-wrap"><img src="' + doc.foto_utama_url + '" alt="Foto utama dokumentasi"></div>' +
        '</div>';

      firstSupport.forEach(function (ph, j) {
        var phOrientClass = ph.orientasi === 'portrait' ? 'is-portrait' : 'is-landscape';
        firstTilesHtml +=
          '<div class="album-tile ' + phOrientClass + '" data-doc-idx="' + dIdx + '" data-photo-idx="' + (1 + j) + '" role="button" tabindex="0" aria-label="Perbesar foto pendukung">' +
          '<div class="album-photo-wrap"><img src="' + ph.foto_url + '" alt="Foto pendukung"></div>' +
          (ph.keterangan ? '<div class="album-tile-caption">' + esc(ph.keterangan) + '</div>' : '') +
          '</div>';
      });

      var firstPageHtml =
        '<div class="album-page">' +
        '<div class="page-heading">' + icons.camera + ' Volume VI: Dokumentasi</div>' +
        '<div class="album-canvas ' + firstLayout + '">' + firstTilesHtml + '</div>' +
        (doc.keterangan ? '<div class="album-footer-caption">' + esc(doc.keterangan) + '</div>' : '') +
        '</div>';

      bookPages.push({ sectionId: 'dokumentasi', html: firstPageHtml });

      var restPhotos = supportPhotos.slice(3);
      var chunkSize = isMobile() ? 4 : 6;
      for (var start = 0; start < restPhotos.length; start += chunkSize) {
        var chunk = restPhotos.slice(start, start + chunkSize);
        var gridLayout;
        if (chunk.length === 1) {
          gridLayout = 'album-single' + (chunk[0].orientasi === 'portrait' ? ' is-portrait' : ' is-landscape');
        } else if (chunk.length === 2) {
          var bothPortrait = chunk[0].orientasi === 'portrait' && chunk[1].orientasi === 'portrait';
          gridLayout = bothPortrait ? 'album-grid-2-port' : 'album-grid-2-land';
        } else if (chunk.length <= 4) {
          gridLayout = 'album-grid-' + chunk.length;
        } else {
          gridLayout = 'album-grid-6 count-' + chunk.length;
        }

        var restTilesHtml = '';
        chunk.forEach(function (ph, j) {
          var photoIdx = 4 + start + j;
          var phOrientClass = ph.orientasi === 'portrait' ? 'is-portrait' : 'is-landscape';
          restTilesHtml +=
            '<div class="album-tile ' + phOrientClass + '" data-doc-idx="' + dIdx + '" data-photo-idx="' + photoIdx + '" role="button" tabindex="0" aria-label="Perbesar foto pendukung">' +
            '<div class="album-photo-wrap"><img src="' + ph.foto_url + '" alt="Foto pendukung"></div>' +
            (ph.keterangan ? '<div class="album-tile-caption">' + esc(ph.keterangan) + '</div>' : '') +
            '</div>';
        });

        var restPageHtml =
          '<div class="album-page">' +
          '<div class="page-heading">' + icons.camera + ' Dokumentasi · Galeri Pendukung</div>' +
          '<div class="album-canvas ' + gridLayout + '">' + restTilesHtml + '</div>' +
          '</div>';

        bookPages.push({ sectionId: 'dokumentasi', html: restPageHtml });
      }
    });
  }

  // ═══════ DOCUMENTATION LIGHTBOX ═══════
  var lightboxEl = $('docLightbox');
  var lightboxImg = $('lightboxImg');
  var lightboxCaption = $('lightboxCaption');
  var lightboxCounter = $('lightboxCounter');
  var lightboxCloseBtn = $('lightboxClose');
  var lightboxPrevBtn = $('lightboxPrev');
  var lightboxNextBtn = $('lightboxNext');
  var lightboxState = { isOpen: false, items: [], index: 0 };

  function renderLightbox() {
    if (!lightboxState.items.length) return;
    var item = lightboxState.items[lightboxState.index];
    lightboxImg.src = item.url;
    lightboxCaption.innerHTML = item.caption ? esc(item.caption) : '';
    lightboxCounter.textContent = (lightboxState.index + 1) + ' / ' + lightboxState.items.length;
    var showArrows = lightboxState.items.length > 1 ? 'flex' : 'none';
    lightboxPrevBtn.style.display = showArrows;
    lightboxNextBtn.style.display = showArrows;
  }

  function openLightbox(docIdx, photoIdx) {
    var docs = PD.documentations || [];
    var doc = docs[docIdx];
    if (!doc || !lightboxEl) return;

    var items = [{ url: doc.foto_utama_url, caption: doc.keterangan }];
    (doc.photos || []).forEach(function (ph) {
      items.push({ url: ph.foto_url, caption: ph.keterangan || doc.keterangan });
    });

    lightboxState.items = items;
    lightboxState.index = Math.max(0, Math.min(photoIdx || 0, items.length - 1));
    lightboxState.isOpen = true;
    renderLightbox();
    lightboxEl.classList.add('active');
    lightboxEl.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightboxState.isOpen || !lightboxEl) return;
    lightboxState.isOpen = false;
    lightboxEl.classList.remove('active');
    lightboxEl.setAttribute('aria-hidden', 'true');
  }

  function stepLightbox(delta) {
    if (!lightboxState.isOpen || lightboxState.items.length <= 1) return;
    lightboxState.index = (lightboxState.index + delta + lightboxState.items.length) % lightboxState.items.length;
    renderLightbox();
  }

  if (lightboxEl) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
    lightboxPrevBtn.addEventListener('click', function () { stepLightbox(-1); });
    lightboxNextBtn.addEventListener('click', function () { stepLightbox(1); });
    lightboxEl.addEventListener('click', function (e) {
      if (e.target === lightboxEl) closeLightbox();
    });
  }

  // ═══════ RENDER PAGES ═══════
  function syncMobilePageVisibility() {
    if (!isMobile()) {
      bookLeftPages.classList.remove('mobile-active');
      bookRightPages.classList.remove('mobile-active');
      return;
    }
    bookLeftPages.classList.add('mobile-active');
    bookRightPages.classList.remove('mobile-active');
  }

  function buildMobileFooter(pageIdx, totalPages) {
    var hasPrev = pageIdx > 0;
    var hasNext = pageIdx < totalPages - 1;

    var prevBtn = hasPrev
      ? '<button type="button" class="page-flip-btn back" data-action="prev">' + icons.chevronLeft + ' Sebelumnya</button>'
      : '<div style="min-width:44px;"></div>';

    var pageLabel = '<span class="page-number">' + (pageIdx + 1) + ' / ' + totalPages + '</span>';

    var nextBtn = hasNext
      ? '<button type="button" class="page-flip-btn" data-action="next">Selanjutnya ' + icons.chevronRight + '</button>'
      : '<button type="button" class="page-flip-btn" data-action="close">Tutup Buku</button>';

    return '<div class="page-footer">' + prevBtn + pageLabel + nextBtn + '</div>';
  }

  function bindMobileFooterButtons(container) {
    var prevBtn = container.querySelector('[data-action="prev"]');
    var nextBtn = container.querySelector('[data-action="next"]');
    var closeBtn = container.querySelector('[data-action="close"]');
    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); goPrevPage(); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); goNextPage(); });
    if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); closeBookFn(); });
  }

  function clonePageHtml(html) {
    return String(html || '').replace(/\sid="[^"]*"/g, '');
  }

  function buildDesktopPageHtml(pageIdx) {
    var total = bookPages.length;
    var data = bookPages[pageIdx];
    if (!data) {
      return '<div class="page-body-area" style="display:flex;align-items:center;justify-content:center;">' +
        '<p style="font-family:\'Playfair Display\',serif;font-style:italic;color:var(--ink-lighter);font-size:14px;">Akhir Portofolio</p>' +
        '</div>' +
        '<div class="page-footer"><span class="page-number">' + total + ' / ' + total + '</span></div>';
    }
    return '<div class="page-body-area">' + data.html + '</div>' +
      '<div class="page-footer"><span class="page-number">' + (pageIdx + 1) + ' / ' + total + '</span></div>';
  }

  function buildMobilePageHtml(pageIdx) {
    var total = bookPages.length;
    var data = bookPages[pageIdx];
    return '<div class="page-body-area">' + data.html + '</div>' +
      buildMobileFooter(pageIdx, total);
  }

  function renderCurrentView() {
    if (!bookPages.length) buildBookPages();
    var total = bookPages.length;

    if (isMobile()) {
      state.currentPage = Math.max(0, Math.min(state.currentPage, total - 1));
      pageLeft.innerHTML = buildMobilePageHtml(state.currentPage);
      pageRight.innerHTML = '';
      bindMobileFooterButtons(pageLeft);
    } else {
      var evenIdx = Math.floor(Math.max(0, Math.min(state.currentPage, total - 1)) / 2) * 2;
      state.currentPage = evenIdx;

      pageLeft.innerHTML = buildDesktopPageHtml(evenIdx);
      pageRight.innerHTML = buildDesktopPageHtml(evenIdx + 1);
    }

    syncMobilePageVisibility();
    updateNav();
    if ($('publicContactForm')) setTimeout(attachContactForm, 20);
  }

  function updateNav() {
    var activeSection = bookPages[state.currentPage] ? bookPages[state.currentPage].sectionId : 'profil';
    document.querySelectorAll('.chapter-nav-item').forEach(function (item) {
      item.classList.toggle('active', item.dataset.section === activeSection);
    });
  }

  var coverInside = bookCoverLeaf.querySelector('.cover-inside');
  var defaultCoverInsideHtml = coverInside ? coverInside.innerHTML : '';

  // ═══════ 3D BOOK OPEN & CLOSE ═══════
  function openBookFn(initialSection, instant) {
    if (state.isOpen || state.isAnimating) return;
    state.isAnimating = true;
    state.isOpen = true;

    bookAssembly.classList.add('is-open');
    stage.classList.add('book-open');
    document.body.classList.add('book-is-open');
    bookCoverLeaf.style.pointerEvents = 'none';
    if (window.DeskAmbient) window.DeskAmbient.sweep();

    buildBookPages();
    if (initialSection && chapterStartPage[initialSection] !== undefined) {
      var target = chapterStartPage[initialSection];
      state.currentPage = isMobile() ? target : Math.floor(target / 2) * 2;
    } else {
      state.currentPage = 0;
    }
    renderCurrentView();

    if (instant || !hasGsap) {
      if (isMobile()) {
        if (hasGsap) {
          gsap.set(bookAssembly, { rotateY: 0, rotateX: 0, x: 0, y: 0, opacity: 1, scale: 1 });
          gsap.set(bookCoverLeaf, { z: 8, rotateY: -165, opacity: 0 });
        } else {
          bookAssembly.style.transform = 'rotateY(0deg) rotateX(0deg)';
          bookCoverLeaf.style.transform = 'translateZ(8px) rotateY(-165deg)';
          bookCoverLeaf.style.opacity = '0';
        }
      } else {
        if (hasGsap) {
          gsap.set(bookAssembly, { x: bookAssembly.offsetWidth / 2, rotateY: 0, rotateX: 0, y: 0, opacity: 1, scale: 1 });
          gsap.set(bookCoverLeaf, { z: -2, rotateY: -180, opacity: 1 });
          gsap.set(bookLeftPages, { opacity: 1 });
        } else {
          bookAssembly.style.transform = 'translateX(' + (bookAssembly.offsetWidth / 2) + 'px) rotateY(0deg) rotateX(0deg)';
          bookCoverLeaf.style.transform = 'translateZ(-2px) rotateY(-180deg)';
          bookLeftPages.style.opacity = '1';
        }
      }
      chapterNav.classList.add('active');
      statusText.textContent = isMobile() ? 'Terbuka · Geser untuk membalik halaman' : 'Terbuka · Klik sisi halaman, panah, atau Spasi';
      state.isAnimating = false;
      return;
    }

    gsap.killTweensOf(bookAssembly);
    gsap.killTweensOf(bookCoverLeaf);
    bookAssembly.classList.remove('is-hovering-cover');
    bookAssembly.classList.add('is-animating-cover');

    if (isMobile()) {
      gsap.set(bookCoverLeaf, { z: 8, opacity: 1 });
      var mobileTl = gsap.timeline({
        onComplete: function () {
          bookAssembly.classList.remove('is-animating-cover');
          chapterNav.classList.add('active');
          statusText.textContent = 'Terbuka · Geser untuk membalik halaman';
          state.isAnimating = false;
        }
      });

      mobileTl
        .to(bookAssembly, { rotateY: 0, rotateX: 0, x: 0, y: 0, duration: 0.35, ease: 'power2.out' }, 0)
        .to(bookCoverLeaf, {
          rotateY: -165,
          z: 8,
          duration: 0.72,
          ease: 'power2.inOut',
          onUpdate: function () {
            var pv = this.progress();
            if (pv > 0.65) {
              bookCoverLeaf.style.opacity = String(Math.max(0, 1 - (pv - 0.65) / 0.35));
            }
          }
        }, 0);
    } else {
      if (coverInside) {
        coverInside.innerHTML = '<div class="page-sheet page-left" style="width:100%;height:100%;">' + clonePageHtml(pageLeft.innerHTML) + '</div><div class="cover-shade"></div>';
      }
      gsap.set(bookCoverLeaf, { z: 8, opacity: 1 });
      var coverShadeOpen = coverInside ? coverInside.querySelector('.cover-shade') : null;
      var halfWidth = bookAssembly.offsetWidth / 2;

      var desktopTl = gsap.timeline({
        onComplete: function () {
          bookAssembly.classList.remove('is-animating-cover');
          gsap.set(bookCoverLeaf, { z: -2 });
          bookLeftPages.style.opacity = '1';
          if (coverInside) coverInside.innerHTML = defaultCoverInsideHtml;
          chapterNav.classList.add('active');
          statusText.textContent = 'Terbuka · Klik sisi halaman, panah, atau Spasi';
          state.isAnimating = false;
        }
      });

      desktopTl
        .to(bookAssembly, { rotateY: 0, rotateX: 0, y: 0, x: halfWidth, duration: 0.82, ease: 'power2.inOut' }, 0)
        .to(bookCoverLeaf, {
          rotateY: -180,
          z: 8,
          duration: 0.82,
          ease: 'power2.inOut',
          onUpdate: function () {
            if (coverShadeOpen) coverShadeOpen.style.opacity = String(Math.sin(this.progress() * Math.PI) * 0.4);
          }
        }, 0);
    }
  }

  function closeBookFn() {
    if (!state.isOpen || state.isAnimating) return;
    state.isAnimating = true;
    state.isOpen = false;

    chapterNav.classList.remove('active');

    if (!hasGsap) {
      bookAssembly.classList.remove('is-open');
      stage.classList.remove('book-open');
      document.body.classList.remove('book-is-open');
      bookLeftPages.classList.remove('mobile-active');
      bookRightPages.classList.remove('mobile-active');
      bookLeftPages.style.opacity = '';
      bookCoverLeaf.style.pointerEvents = '';
      bookCoverLeaf.style.opacity = '1';
      bookCoverLeaf.style.transform = 'translateZ(8px) rotateY(0deg)';
      bookAssembly.style.transform = 'rotateY(-12deg) rotateX(4deg)';
      statusText.textContent = 'Klik buku atau tekan Spasi untuk membuka';
      state.isAnimating = false;
      return;
    }

    gsap.killTweensOf(bookAssembly);
    gsap.killTweensOf(bookCoverLeaf);
    bookAssembly.classList.add('is-animating-cover');

    if (isMobile()) {
      gsap.set(bookCoverLeaf, { z: 8 });
      var mobileCloseTl = gsap.timeline({
        onComplete: function () {
          bookAssembly.classList.remove('is-animating-cover');
          bookAssembly.classList.remove('is-open');
          stage.classList.remove('book-open');
          document.body.classList.remove('book-is-open');
          bookLeftPages.classList.remove('mobile-active');
          bookRightPages.classList.remove('mobile-active');
          bookCoverLeaf.style.pointerEvents = '';
          gsap.set(bookCoverLeaf, { z: 8, rotateY: 0, opacity: 1 });
          statusText.textContent = 'Klik buku atau tekan Spasi untuk membuka';
          state.isAnimating = false;
        }
      });

      mobileCloseTl
        .to(bookCoverLeaf, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 0)
        .to(bookCoverLeaf, { rotateY: 0, z: 8, duration: 0.6, ease: 'power2.inOut' }, 0.05)
        .to(bookAssembly, { rotateY: -12, rotateX: 4, x: 0, y: 0, duration: 0.6, ease: 'power2.out' }, 0.1);
    } else {
      if (coverInside) {
        coverInside.innerHTML = '<div class="page-sheet page-left" style="width:100%;height:100%;">' + clonePageHtml(pageLeft.innerHTML) + '</div><div class="cover-shade"></div>';
      }
      var coverShadeClose = coverInside ? coverInside.querySelector('.cover-shade') : null;
      gsap.set(bookCoverLeaf, { z: 8, rotateY: -180, opacity: 1 });

      var desktopCloseTl = gsap.timeline({
        onComplete: function () {
          bookAssembly.classList.remove('is-animating-cover');
          bookAssembly.classList.remove('is-open');
          stage.classList.remove('book-open');
          document.body.classList.remove('book-is-open');
          bookLeftPages.style.opacity = '';
          bookCoverLeaf.style.pointerEvents = '';
          gsap.set(bookCoverLeaf, { z: 8, rotateY: 0, opacity: 1 });
          if (coverInside) coverInside.innerHTML = defaultCoverInsideHtml;
          statusText.textContent = 'Klik buku atau tekan Spasi untuk membuka';
          state.isAnimating = false;
        }
      });

      desktopCloseTl
        .to(bookCoverLeaf, {
          rotateY: 0,
          z: 8,
          opacity: 1,
          duration: 0.78,
          ease: 'power2.inOut',
          onUpdate: function () {
            if (coverShadeClose) coverShadeClose.style.opacity = String(Math.sin(this.progress() * Math.PI) * 0.4);
          }
        }, 0)
        .to(bookAssembly, { x: 0, rotateY: -12, rotateX: 4, y: 0, duration: 0.78, ease: 'power2.inOut' }, 0);
    }
  }

  // ═══════ CONTENT-BEARING 3D PAGE TURN ═══════
  function flipPage3D(direction, targetPage) {
    if (!hasGsap) {
      state.currentPage = targetPage;
      renderCurrentView();
      return;
    }

    state.isAnimating = true;
    var flipFront = pageFlipSheet.querySelector('.flip-front');
    var flipBack = pageFlipSheet.querySelector('.flip-back');

    gsap.killTweensOf(pageFlipSheet);
    pageFlipSheet.style.display = 'block';

    if (!isMobile()) {
      if (direction === 'next') {
        flipFront.innerHTML = '<div class="page-sheet page-right">' + clonePageHtml(pageRight.innerHTML) + '</div><div class="flip-shade"></div>';
        flipBack.innerHTML = '<div class="page-sheet page-left">' + clonePageHtml(buildDesktopPageHtml(targetPage)) + '</div><div class="flip-shade"></div>';
        pageRight.innerHTML = buildDesktopPageHtml(targetPage + 1);

        var frontShadeN = flipFront.querySelector('.flip-shade');
        var backShadeN = flipBack.querySelector('.flip-shade');

        gsap.fromTo(
          pageFlipSheet,
          { z: 6, rotateY: 0, opacity: 1 },
          {
            z: 6,
            rotateY: -180,
            duration: 0.6,
            ease: 'power2.inOut',
            onUpdate: function () {
              var s = Math.sin(this.progress() * Math.PI) * 0.42;
              if (frontShadeN) frontShadeN.style.opacity = s;
              if (backShadeN) backShadeN.style.opacity = s;
            },
            onComplete: function () {
              state.currentPage = targetPage;
              renderCurrentView();
              pageFlipSheet.style.display = 'none';
              flipFront.innerHTML = '<div class="flip-shade"></div>';
              flipBack.innerHTML = '<div class="flip-shade"></div>';
              gsap.set(pageFlipSheet, { z: 6, rotateY: 0, opacity: 1 });
              state.isAnimating = false;
            }
          }
        );
      } else {
        flipBack.innerHTML = '<div class="page-sheet page-left">' + clonePageHtml(pageLeft.innerHTML) + '</div><div class="flip-shade"></div>';
        flipFront.innerHTML = '<div class="page-sheet page-right">' + clonePageHtml(buildDesktopPageHtml(targetPage + 1)) + '</div><div class="flip-shade"></div>';
        pageLeft.innerHTML = buildDesktopPageHtml(targetPage);

        var frontShadeP = flipFront.querySelector('.flip-shade');
        var backShadeP = flipBack.querySelector('.flip-shade');

        gsap.fromTo(
          pageFlipSheet,
          { z: 6, rotateY: -180, opacity: 1 },
          {
            z: 6,
            rotateY: 0,
            duration: 0.6,
            ease: 'power2.inOut',
            onUpdate: function () {
              var s = Math.sin(this.progress() * Math.PI) * 0.42;
              if (frontShadeP) frontShadeP.style.opacity = s;
              if (backShadeP) backShadeP.style.opacity = s;
            },
            onComplete: function () {
              state.currentPage = targetPage;
              renderCurrentView();
              pageFlipSheet.style.display = 'none';
              flipFront.innerHTML = '<div class="flip-shade"></div>';
              flipBack.innerHTML = '<div class="flip-shade"></div>';
              gsap.set(pageFlipSheet, { z: 6, rotateY: 0, opacity: 1 });
              state.isAnimating = false;
            }
          }
        );
      }
      return;
    }

    // Mobile single-page realistic flip
    if (direction === 'next') {
      flipFront.innerHTML = '<div class="page-sheet page-left">' + clonePageHtml(pageLeft.innerHTML) + '</div><div class="flip-shade"></div>';
      flipBack.innerHTML = '<div class="flip-shade"></div>';
      state.currentPage = targetPage;
      renderCurrentView();

      var mShadeN = flipFront.querySelector('.flip-shade');
      gsap.fromTo(
        pageFlipSheet,
        { z: 6, rotateY: 0, opacity: 1 },
        {
          z: 6,
          rotateY: -155,
          duration: 0.48,
          ease: 'power2.inOut',
          onUpdate: function () {
            var pVal = this.progress();
            if (mShadeN) mShadeN.style.opacity = Math.sin(pVal * Math.PI) * 0.35;
            if (pVal > 0.62) {
              pageFlipSheet.style.opacity = String(Math.max(0, 1 - (pVal - 0.62) / 0.38));
            }
          },
          onComplete: function () {
            pageFlipSheet.style.display = 'none';
            flipFront.innerHTML = '<div class="flip-shade"></div>';
            gsap.set(pageFlipSheet, { z: 6, rotateY: 0, opacity: 1 });
            state.isAnimating = false;
          }
        }
      );
    } else {
      flipFront.innerHTML = '<div class="page-sheet page-left">' + clonePageHtml(buildMobilePageHtml(targetPage)) + '</div><div class="flip-shade"></div>';
      flipBack.innerHTML = '<div class="flip-shade"></div>';
      var mShadeP = flipFront.querySelector('.flip-shade');

      gsap.fromTo(
        pageFlipSheet,
        { z: 6, rotateY: -155, opacity: 0.35 },
        {
          z: 6,
          rotateY: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power2.out',
          onUpdate: function () {
            if (mShadeP) mShadeP.style.opacity = Math.sin(this.progress() * Math.PI) * 0.35;
          },
          onComplete: function () {
            state.currentPage = targetPage;
            renderCurrentView();
            pageFlipSheet.style.display = 'none';
            flipFront.innerHTML = '<div class="flip-shade"></div>';
            gsap.set(pageFlipSheet, { z: 6, rotateY: 0, opacity: 1 });
            state.isAnimating = false;
          }
        }
      );
    }
  }

  function goToPage(targetPage) {
    if (!state.isOpen || state.isAnimating) return;
    var total = bookPages.length;
    var clamped = Math.max(0, Math.min(targetPage, total - 1));
    if (!isMobile()) clamped = Math.floor(clamped / 2) * 2;
    if (clamped === state.currentPage) return;

    var direction = clamped > state.currentPage ? 'next' : 'prev';
    flipPage3D(direction, clamped);
  }

  function goNextPage() {
    var step = isMobile() ? 1 : 2;
    if (state.currentPage + step < bookPages.length) {
      goToPage(state.currentPage + step);
    } else {
      closeBookFn();
    }
  }

  function goPrevPage() {
    var step = isMobile() ? 1 : 2;
    if (state.currentPage - step >= 0) {
      goToPage(state.currentPage - step);
    } else {
      closeBookFn();
    }
  }

  function navigateToSection(sectionId) {
    if (!state.isOpen || state.isAnimating) return;
    var target = chapterStartPage[sectionId];
    if (target === undefined) return;
    if (!isMobile()) target = Math.floor(target / 2) * 2;
    goToPage(target);
  }

  // ═══════ CONTACT FORM ═══════
  function attachContactForm() {
    var form = $('publicContactForm');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var alertBox = $('contactAlert');
      var btn = $('submitContactBtn');
      var originalText = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Mengirim...';

      var data = {
        name: $('sender_name').value,
        email: $('sender_email').value,
        subject: $('subject').value,
        message: $('message_content').value
      };

      try {
        var res = await fetch('/dashboard/messages/send-public', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        var result = await res.json();
        alertBox.style.display = 'block';
        alertBox.className = 'form-alert ' + (res.ok && result.success ? 'success' : 'error');
        alertBox.textContent = (res.ok && result.success ? 'Terkirim: ' : 'Gagal: ') + (result.message || 'Terjadi kesalahan.');
        if (res.ok && result.success) form.reset();
      } catch (err) {
        alertBox.style.display = 'block';
        alertBox.className = 'form-alert error';
        alertBox.textContent = 'Gagal terhubung ke server.';
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  }

  // ═══════ EVENTS ═══════
  var coverFront = bookCoverLeaf.querySelector('.cover-front');
  var supportsHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  if (supportsHover && typeof gsap !== 'undefined') {
    bookAssembly.addEventListener('mousemove', function (e) {
      if (state.isOpen || state.isAnimating || isMobile()) return;
      var rect = bookAssembly.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (coverFront) {
        coverFront.style.setProperty('--sheen-x', ((nx + 0.5) * 100).toFixed(1) + '%');
        coverFront.style.setProperty('--sheen-y', ((ny + 0.5) * 100).toFixed(1) + '%');
      }
      bookAssembly.classList.add('is-hovering-cover');

      gsap.to(bookAssembly, {
        rotateY: -12 + nx * 10,
        rotateX: 4 - ny * 8,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(bookCoverLeaf, {
        rotateY: -8,
        z: 8,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });

    bookAssembly.addEventListener('mouseleave', function () {
      if (state.isOpen || state.isAnimating) return;
      bookAssembly.classList.remove('is-hovering-cover');
      gsap.to(bookAssembly, {
        rotateY: -12,
        rotateX: 4,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(bookCoverLeaf, {
        rotateY: 0,
        z: 8,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });
  }

  bookAssembly.addEventListener('click', function () {
    if (!state.isOpen && !state.isAnimating) openBookFn();
  });

  bookCoverLeaf.addEventListener('keydown', function (e) {
    if (!state.isOpen && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openBookFn();
    }
  });

  closeBookBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    closeBookFn();
  });

  // Desktop: click left page to go back, right page to go forward
  // Mobile: tap left 35% to go back, right 35% to go forward
  bookLeftPages.addEventListener('click', function (e) {
    if (!state.isOpen || state.isAnimating) return;
    var docTrigger = e.target.closest('[data-doc-idx]');
    if (docTrigger) {
      e.stopPropagation();
      openLightbox(Number(docTrigger.dataset.docIdx), Number(docTrigger.dataset.photoIdx || 0));
      return;
    }
    if (e.target.closest('button, a, input, textarea, label')) return;
    if (isMobile()) {
      var rect = bookLeftPages.getBoundingClientRect();
      var relX = e.clientX - rect.left;
      if (relX < rect.width * 0.35 && state.currentPage > 0) {
        goPrevPage();
      } else if (relX > rect.width * 0.65 && state.currentPage + 1 < bookPages.length) {
        goNextPage();
      }
      return;
    }
    goPrevPage();
  });

  bookRightPages.addEventListener('click', function (e) {
    if (!state.isOpen || state.isAnimating || isMobile()) return;
    var docTrigger = e.target.closest('[data-doc-idx]');
    if (docTrigger) {
      e.stopPropagation();
      openLightbox(Number(docTrigger.dataset.docIdx), Number(docTrigger.dataset.photoIdx || 0));
      return;
    }
    if (e.target.closest('button, a, input, textarea, label')) return;
    goNextPage();
  });

  // Chapter navigation
  document.querySelectorAll('.chapter-nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      navigateToSection(item.dataset.section);
    });
  });

  // Keyboard navigation (Space to open/advance, arrows, Escape)
  window.addEventListener('keydown', function (e) {
    if (lightboxState.isOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      return;
    }

    var activeTag = document.activeElement ? document.activeElement.tagName : '';
    var isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    var isSpace = e.code === 'Space' || e.key === ' ';

    if (!state.isOpen) {
      if (isSpace && !isTyping) {
        e.preventDefault();
        openBookFn();
      }
      return;
    }

    if (e.key === 'Escape') {
      closeBookFn();
      return;
    }

    if (isTyping) return;

    if (isSpace && activeTag !== 'BUTTON' && activeTag !== 'A') {
      e.preventDefault();
      if (e.shiftKey) {
        if (state.currentPage > 0) goPrevPage();
      } else if (state.currentPage + (isMobile() ? 1 : 2) < bookPages.length) {
        goNextPage();
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (state.currentPage + (isMobile() ? 1 : 2) < bookPages.length) goNextPage();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.currentPage > 0) goPrevPage();
    }
  });

  // Touch swipe support on mobile
  (function initTouchSwipe() {
    var startX = 0;
    var startY = 0;
    var tracking = false;

    bookAssembly.addEventListener('touchstart', function (e) {
      if (!state.isOpen || !isMobile() || state.isAnimating) return;
      if (e.target.closest('input, textarea, button, a')) return;
      if (e.touches.length === 1) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      }
    }, { passive: true });

    bookAssembly.addEventListener('touchend', function (e) {
      if (!tracking || !state.isOpen || !isMobile() || state.isAnimating) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0 && state.currentPage + 1 < bookPages.length) goNextPage();
        else if (dx > 0 && state.currentPage > 0) goPrevPage();
      }
    }, { passive: true });
  })();

  // Resize / orientation sync with re-pagination
  (function initResizeSync() {
    var timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!state.isOpen) return;
        buildBookPages();
        renderCurrentView();
        bookCoverLeaf.style.pointerEvents = 'none';
        if (!hasGsap) {
          if (isMobile()) {
            bookAssembly.style.transform = 'rotateY(0deg) rotateX(0deg)';
            bookCoverLeaf.style.opacity = '0';
          } else {
            bookAssembly.style.transform = 'translateX(' + (bookAssembly.offsetWidth / 2) + 'px) rotateY(0deg) rotateX(0deg)';
            bookCoverLeaf.style.transform = 'translateZ(3px) rotateY(-180deg)';
            bookCoverLeaf.style.opacity = '1';
            bookLeftPages.style.opacity = '1';
          }
          return;
        }
        if (isMobile()) {
          gsap.set(bookAssembly, { x: 0, rotateY: 0, rotateX: 0, y: 0 });
          gsap.set(bookCoverLeaf, { z: 8, opacity: 0 });
        } else {
          gsap.set(bookAssembly, { x: bookAssembly.offsetWidth / 2, rotateY: 0, rotateX: 0, y: 0 });
          gsap.set(bookCoverLeaf, { z: -2, rotateY: -180, opacity: 1 });
          gsap.set(bookLeftPages, { opacity: 1 });
        }
      }, 120);
    });
  })();

  // ═══════ POINTER-ONLY ENHANCEMENTS ═══════
  if (hasGsap && isFinePointer()) {
    var curMx = 0;
    var curMy = 0;
    document.addEventListener('mousemove', function (e) {
      if (state.isOpen || state.isAnimating) return;
      var mx = (e.clientX / window.innerWidth - 0.5) * 2;
      var my = (e.clientY / window.innerHeight - 0.5) * 2;
      curMx += (mx - curMx) * 0.08;
      curMy += (my - curMy) * 0.08;
      gsap.to(bookAssembly, {
        rotateY: -12 + curMx * 12,
        rotateX: 4 - curMy * 8,
        y: curMy * -8,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });
  }

  // ═══════ DESK AMBIENT INIT ═══════
  if (window.DeskAmbient) {
    window.DeskAmbient.init({
      bookEl: bookAssembly,
      isBookOpen: function () { return state.isOpen; }
    });
  }

  // ═══════ INITIAL ENTRANCE & HASH DEEP-LINK ═══════
  function handleHashNav() {
    var h = (window.location.hash || '').replace('#', '').toLowerCase();
    if (!h || sectionOrder.indexOf(h) === -1) return false;
    if (!state.isOpen) {
      openBookFn(h, true);
    } else {
      navigateToSection(h);
    }
    return true;
  }

  window.addEventListener('hashchange', handleHashNav);

  if (!handleHashNav() && hasGsap) {
    gsap.fromTo(
      bookAssembly,
      { opacity: 0, y: 40, rotateY: -22, rotateX: 8, scale: 0.94 },
      {
        opacity: 1,
        y: 0,
        rotateY: -12,
        rotateX: 4,
        scale: 1,
        duration: 0.9,
        ease: 'power3.out'
      }
    );
  }
})();
