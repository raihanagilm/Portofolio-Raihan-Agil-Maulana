# pyrefly: ignore [missing-import]
from flask import Blueprint, render_template, request, redirect, url_for, flash
from Backend.utils.auth_helper import login_required
from Backend.database import db, Documentation, DocumentationPhoto
from Backend.utils.cloudinary_helper import upload_media, delete_media

documentation_bp = Blueprint('documentation', __name__, url_prefix='/dashboard/documentation')

VALID_ORIENTATIONS = {'landscape', 'portrait', 'square'}


def _sanitize_orientation(val):
    val = (val or 'landscape').strip().lower()
    return val if val in VALID_ORIENTATIONS else 'landscape'


@documentation_bp.route('/')
@login_required
def index():
    docs = Documentation.query.order_by(Documentation.created_at.desc()).all()
    return render_template('dashboard/documentation.html', documentations=docs, active_page='dokumentasi')


@documentation_bp.route('/add', methods=['POST'])
@login_required
def add():
    keterangan = (request.form.get('keterangan') or '').strip()
    orientasi_utama = _sanitize_orientation(request.form.get('orientasi_utama'))
    foto_utama_file = request.files.get('foto_utama')

    if not foto_utama_file or not foto_utama_file.filename:
        flash('Foto utama wajib diunggah.', 'danger')
        return redirect(url_for('documentation.index'))

    if not keterangan:
        flash('Keterangan dokumentasi wajib diisi.', 'danger')
        return redirect(url_for('documentation.index'))

    foto_utama_url = upload_media(foto_utama_file, folder='documentation')
    if not foto_utama_url:
        flash('Gagal mengunggah foto utama ke Cloudinary.', 'danger')
        return redirect(url_for('documentation.index'))

    doc = Documentation(
        keterangan=keterangan,
        foto_utama_url=foto_utama_url,
        orientasi_utama=orientasi_utama,
        is_visible=True
    )
    db.session.add(doc)
    db.session.commit()

    # Upload supporting photos (0, 1, or many) with per-photo captions
    files = request.files.getlist('supporting_photos')
    captions = request.form.getlist('supporting_captions')
    orientations = request.form.getlist('supporting_orientations')

    for idx, f in enumerate(files):
        if f and f.filename:
            url = upload_media(f, folder='documentation_support')
            if url:
                cap = (captions[idx] if idx < len(captions) else '').strip()
                ori = _sanitize_orientation(orientations[idx] if idx < len(orientations) else 'landscape')
                db.session.add(DocumentationPhoto(
                    dokumentasi_id=doc.id,
                    foto_url=url,
                    keterangan=cap,
                    orientasi=ori,
                    urutan=idx
                ))
    db.session.commit()

    flash('Dokumentasi berhasil ditambahkan!', 'success')
    return redirect(url_for('documentation.index'))


@documentation_bp.route('/edit/<int:doc_id>', methods=['POST'])
@login_required
def edit(doc_id):
    doc = Documentation.query.get_or_404(doc_id)
    keterangan = (request.form.get('keterangan') or '').strip()
    if keterangan:
        doc.keterangan = keterangan

    orientasi_utama = request.form.get('orientasi_utama')
    if orientasi_utama:
        doc.orientasi_utama = _sanitize_orientation(orientasi_utama)

    foto_utama_file = request.files.get('foto_utama')
    if foto_utama_file and foto_utama_file.filename:
        new_url = upload_media(foto_utama_file, folder='documentation')
        if new_url:
            if doc.foto_utama_url:
                delete_media(doc.foto_utama_url)
            doc.foto_utama_url = new_url

    # Update captions for existing supporting photos
    existing_ids = request.form.getlist('existing_photo_ids')
    existing_captions = request.form.getlist('existing_photo_captions')
    for idx, pid_str in enumerate(existing_ids):
        try:
            pid = int(pid_str)
        except ValueError:
            continue
        photo = DocumentationPhoto.query.filter_by(id=pid, dokumentasi_id=doc.id).first()
        if photo and idx < len(existing_captions):
            photo.keterangan = (existing_captions[idx] or '').strip()

    # Add new supporting photos if any
    start_order = len(doc.photos)
    files = request.files.getlist('supporting_photos')
    captions = request.form.getlist('supporting_captions')
    orientations = request.form.getlist('supporting_orientations')

    for idx, f in enumerate(files):
        if f and f.filename:
            url = upload_media(f, folder='documentation_support')
            if url:
                cap = (captions[idx] if idx < len(captions) else '').strip()
                ori = _sanitize_orientation(orientations[idx] if idx < len(orientations) else 'landscape')
                db.session.add(DocumentationPhoto(
                    dokumentasi_id=doc.id,
                    foto_url=url,
                    keterangan=cap,
                    orientasi=ori,
                    urutan=start_order + idx
                ))

    db.session.commit()
    flash('Dokumentasi berhasil diperbarui!', 'success')
    return redirect(url_for('documentation.index'))


@documentation_bp.route('/delete_photo/<int:photo_id>', methods=['POST'])
@login_required
def delete_photo(photo_id):
    photo = DocumentationPhoto.query.get_or_404(photo_id)
    if photo.foto_url:
        delete_media(photo.foto_url)
    db.session.delete(photo)
    db.session.commit()
    flash('Foto pendukung dihapus.', 'info')
    return redirect(url_for('documentation.index'))


@documentation_bp.route('/delete/<int:doc_id>', methods=['POST'])
@login_required
def delete(doc_id):
    doc = Documentation.query.get_or_404(doc_id)
    if doc.foto_utama_url:
        delete_media(doc.foto_utama_url)
    for photo in doc.photos:
        if photo.foto_url:
            delete_media(photo.foto_url)
    db.session.delete(doc)
    db.session.commit()
    flash('Dokumentasi dihapus.', 'info')
    return redirect(url_for('documentation.index'))


@documentation_bp.route('/toggle/<int:doc_id>', methods=['POST'])
@login_required
def toggle_visibility(doc_id):
    doc = Documentation.query.get_or_404(doc_id)
    doc.is_visible = not doc.is_visible
    db.session.commit()
    status = 'ditampilkan' if doc.is_visible else 'disembunyikan'
    flash(f'Dokumentasi berhasil {status} di portofolio publik.', 'info')
    return redirect(url_for('documentation.index'))
