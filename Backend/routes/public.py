# pyrefly: ignore [missing-import]
from flask import Blueprint, render_template, request, redirect, url_for
from Backend.database import db, Profile, Project, Skill, Experience, Education, Documentation, VisitorLog

public_bp = Blueprint('public', __name__)

@public_bp.route('/admin')
def admin_redirect():
    return redirect(url_for('auth.login_page'))

def _log_visitor():
    try:
        ip = request.headers.get('X-Forwarded-For', request.remote_addr)
        if ip and ',' in ip:
            ip = ip.split(',')[0].strip()
        ua = request.user_agent.string[:250] if request.user_agent else ''
        vlog = VisitorLog(ip_address=ip, user_agent=ua, path=request.path)
        db.session.add(vlog)
        db.session.commit()
    except Exception:
        db.session.rollback()

@public_bp.route('/')
def index():
    _log_visitor()

    profile = Profile.query.first()
    if not profile:
        profile = Profile()

    projects = Project.query.filter_by(is_visible=True).order_by(Project.created_at.desc()).all()
    skills = Skill.query.filter_by(is_visible=True).all()
    experiences = Experience.query.filter_by(is_visible=True).order_by(Experience.order_index.asc(), Experience.id.desc()).all()
    educations = Education.query.filter_by(is_visible=True, type='education').all()
    certificates = Education.query.filter_by(is_visible=True, type='certificate').all()
    documentations = Documentation.query.filter_by(is_visible=True).order_by(Documentation.created_at.desc()).all()

    return render_template(
        'public.html',
        profile=profile,
        projects=projects,
        skills=skills,
        experiences=experiences,
        educations=educations,
        certificates=certificates,
        documentations=documentations
    )

@public_bp.route('/v2')
@public_bp.route('/v2/')
def index_v2():
    _log_visitor()
    profile = Profile.query.first()
    if not profile:
        profile = Profile()

    projects = Project.query.filter_by(is_visible=True).order_by(Project.created_at.desc()).all()
    skills = Skill.query.filter_by(is_visible=True).all()
    experiences = Experience.query.filter_by(is_visible=True).order_by(Experience.order_index.asc(), Experience.id.desc()).all()
    educations = Education.query.filter_by(is_visible=True, type='education').all()
    certificates = Education.query.filter_by(is_visible=True, type='certificate').all()
    documentations = Documentation.query.filter_by(is_visible=True).order_by(Documentation.created_at.desc()).all()

    return render_template(
        'public_v2.html',
        profile=profile,
        projects=projects,
        skills=skills,
        experiences=experiences,
        educations=educations,
        certificates=certificates,
        documentations=documentations
    )

@public_bp.route('/project/<int:project_id>')
def project_detail(project_id):
    proj = Project.query.get_or_404(project_id)
    if not proj.is_visible:
        return redirect(url_for('public.index'))
    return render_template('project_detail.html', project=proj)


@public_bp.route('/v2/project/<int:project_id>')
def project_detail_v2(project_id):
    proj = Project.query.get_or_404(project_id)
    if not proj.is_visible:
        return redirect(url_for('public.index_v2'))
    profile = Profile.query.first() or Profile()
    related = (Project.query.filter(Project.is_visible.is_(True), Project.id != proj.id)
               .order_by(Project.created_at.desc()).limit(3).all())
    return render_template('project_detail_v2.html', profile=profile, project=proj, related=related)

@public_bp.route('/v2/dokumentasi/<int:doc_id>')
def documentation_detail_v2(doc_id):
    doc = Documentation.query.get_or_404(doc_id)
    if not doc.is_visible:
        return redirect(url_for('public.index_v2'))
    profile = Profile.query.first() or Profile()
    return render_template('documentation_detail_v2.html', profile=profile, doc=doc)
