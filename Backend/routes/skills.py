# pyrefly: ignore [missing-import]
import io
import re
from flask import Blueprint, render_template, request, redirect, url_for, flash
from werkzeug.datastructures import FileStorage
from Backend.utils.auth_helper import login_required
from Backend.database import db, Skill
from Backend.utils.cloudinary_helper import upload_media, delete_media

skills_bp = Blueprint('skills', __name__, url_prefix='/dashboard/skills')


def _is_valid_http_url(url):
    return bool(url and (url.startswith('http://') or url.startswith('https://')))


def _is_cloudinary_url(url):
    return 'res.cloudinary.com' in (url or '')


def _sanitize_and_prepare_svg(raw_svg):
    if not raw_svg:
        return None
    match = re.search(r'<svg\b[^>]*>.*?</svg>', raw_svg.strip(), flags=re.IGNORECASE | re.DOTALL)
    if not match:
        return None
    svg = match.group(0)
    svg = re.sub(r'<script\b[^>]*>.*?</script>', '', svg, flags=re.IGNORECASE | re.DOTALL)
    svg = re.sub(r'<foreignObject\b[^>]*>.*?</foreignObject>', '', svg, flags=re.IGNORECASE | re.DOTALL)
    svg = re.sub(r'\son[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)', '', svg, flags=re.IGNORECASE)
    svg = re.sub(r'javascript\s*:', '', svg, flags=re.IGNORECASE)
    if not re.search(r'<svg\b[^>]*\bxmlns\s*=', svg, flags=re.IGNORECASE):
        svg = re.sub(r'^<svg\b', '<svg xmlns="http://www.w3.org/2000/svg"', svg, count=1, flags=re.IGNORECASE)
    return svg


def _upload_svg_code(raw_svg, skill_name):
    clean_svg = _sanitize_and_prepare_svg(raw_svg)
    if not clean_svg:
        return None
    slug = re.sub(r'[^a-z0-9]+', '-', (skill_name or 'skill').lower()).strip('-') or 'skill'
    storage = FileStorage(
        stream=io.BytesIO(clean_svg.encode('utf-8')),
        filename=f'{slug}-icon.svg',
        content_type='image/svg+xml'
    )
    return upload_media(storage, folder='skills')

@skills_bp.route('/')
@login_required
def index():
    skills = Skill.query.order_by(Skill.category.asc(), Skill.name.asc()).all()
    return render_template('dashboard/skills.html', skills=skills, active_page='keahlian')

@skills_bp.route('/add', methods=['POST'])
@login_required
def add():
    name = request.form.get('name')
    category = request.form.get('category', 'Frontend Development')
    
    icon_url = ''
    icon_svg_code = (request.form.get('icon_svg_code') or '').strip()
    if 'icon_svg' in request.files and request.files['icon_svg'].filename:
        icon_url = upload_media(request.files['icon_svg'], folder='skills')
    elif icon_svg_code:
        if '<svg' in icon_svg_code.lower() and '</svg>' in icon_svg_code.lower():
            uploaded_url = _upload_svg_code(icon_svg_code, name)
            if uploaded_url:
                icon_url = uploaded_url
            else:
                flash('Gagal mengunggah kode SVG. Pastikan kode SVG valid dan konfigurasi Cloudinary aktif.', 'danger')
        elif _is_valid_http_url(icon_svg_code):
            icon_url = icon_svg_code

    if name:
        skill = Skill(name=name, category=category, icon=icon_url, is_visible=True)
        db.session.add(skill)
        db.session.commit()
        flash('Skill/Keahlian berhasil ditambahkan!', 'success')

    return redirect(url_for('skills.index'))

@skills_bp.route('/edit/<int:skill_id>', methods=['POST'])
@login_required
def edit(skill_id):
    skill = Skill.query.get_or_404(skill_id)
    skill.name = request.form.get('name', skill.name)
    skill.category = request.form.get('category', skill.category)

    icon_svg_code = (request.form.get('icon_svg_code') or '').strip()
    new_icon_url = None
    if 'icon_svg' in request.files and request.files['icon_svg'].filename:
        new_icon_url = upload_media(request.files['icon_svg'], folder='skills')
    elif icon_svg_code:
        if '<svg' in icon_svg_code.lower() and '</svg>' in icon_svg_code.lower():
            new_icon_url = _upload_svg_code(icon_svg_code, skill.name)
            if not new_icon_url:
                flash('Gagal mengunggah kode SVG. Pastikan kode SVG valid dan konfigurasi Cloudinary aktif.', 'danger')
        elif _is_valid_http_url(icon_svg_code):
            new_icon_url = icon_svg_code

    if new_icon_url and new_icon_url != skill.icon:
        if _is_cloudinary_url(skill.icon):
            delete_media(skill.icon)
        skill.icon = new_icon_url

    db.session.commit()
    flash('Skill berhasil diperbarui!', 'success')
    return redirect(url_for('skills.index'))

@skills_bp.route('/toggle/<int:skill_id>', methods=['POST'])
@login_required
def toggle_visibility(skill_id):
    skill = Skill.query.get_or_404(skill_id)
    skill.is_visible = not skill.is_visible
    db.session.commit()
    status = "ditampilkan" if skill.is_visible else "disembunyikan"
    flash(f'Skill berhasil {status} di portofolio publik.', 'info')
    return redirect(url_for('skills.index'))

@skills_bp.route('/delete/<int:skill_id>', methods=['POST'])
@login_required
def delete(skill_id):
    skill = Skill.query.get_or_404(skill_id)
    if _is_cloudinary_url(skill.icon):
        delete_media(skill.icon)
    db.session.delete(skill)
    db.session.commit()
    flash('Skill berhasil dihapus.', 'info')
    return redirect(url_for('skills.index'))
