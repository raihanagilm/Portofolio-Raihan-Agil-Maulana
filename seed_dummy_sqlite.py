"""Isi database SQLite lokal dengan data dummy acak untuk pengembangan tampilan.

Jalankan dari root proyek:
    .venv/bin/python seed_dummy_sqlite.py

Skrip ini sengaja hanya mau berjalan untuk DATABASE_URL SQLite agar data
produksi (MySQL/TiDB) tidak tertimpa. Semua tabel dibuat ulang dari nol.
"""

import os
import random
from datetime import datetime, timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DEFAULT_SQLITE = "sqlite:///" + os.path.join(BASE_DIR, "portfolio_dummy.sqlite3")
os.environ.setdefault("DATABASE_URL", DEFAULT_SQLITE)
os.environ.setdefault("SECRET_KEY", "local-dummy-secret-key")

if not os.environ["DATABASE_URL"].startswith("sqlite"):
    raise SystemExit(
        "Berhenti: seed dummy hanya untuk SQLite. "
        "DATABASE_URL saat ini bukan SQLite, jadi tidak ada data yang diubah."
    )

from werkzeug.security import generate_password_hash

from app import app
from Backend.database import (
    Documentation,
    DocumentationPhoto,
    Education,
    Experience,
    Message,
    Profile,
    Project,
    Skill,
    User,
    VisitorLog,
    db,
)

rng = random.Random()  # acak sungguhan, hasil berbeda tiap dijalankan

TITLES = [
    "Full-Stack Developer & UI/UX Designer",
    "Web Developer & Tech Enthusiast",
    "Software Engineer & Product Builder",
    "Frontend Developer & Creative Coder",
]
CITIES = ["Salatiga, Indonesia", "Semarang, Indonesia", "Yogyakarta, Indonesia", "Surakarta, Indonesia"]
PROJECT_WORDS = [
    ("Nusa", "Dashboard"), ("Kala", "Planner"), ("Ruang", "Belajar"), ("Saji", "POS"),
    ("Tani", "Monitor"), ("Kirim", "Cepat"), ("Arsip", "Digital"), ("Pantau", "Stok"),
    ("Jadwal", "Ku"), ("Catat", "Harian"), ("Lapor", "Warga"), ("Toko", "Mini"),
]
PROJECT_CATEGORIES = ["Web App", "Mobile App", "Dashboard", "Sistem Informasi", "UI/UX"]
TAG_POOL = ["Flask", "Python", "JavaScript", "SQLite", "MySQL", "Tailwind CSS", "REST API", "Figma", "Git", "Docker"]
SKILL_POOL = [
    ("Python", "Backend"), ("Flask", "Backend"), ("JavaScript", "Frontend"),
    ("HTML & CSS", "Frontend"), ("SQLite", "Database"), ("MySQL", "Database"),
    ("REST API", "Backend"), ("Git & GitHub", "Tools"), ("Figma", "Tools"),
    ("UI Design", "Design"), ("Komunikasi", "Soft Skill"), ("Kerja Tim", "Soft Skill"),
    ("Bahasa Indonesia", "Bahasa"), ("Bahasa Inggris", "Bahasa"),
]
COMPANIES = ["PT Contoh Digital", "Studio Kreatif Nusantara", "CV Data Acak", "PT Simulasi Teknologi", "Lab Komputer Kampus"]
POSITIONS = ["Web Developer", "Frontend Developer", "Backend Developer", "UI/UX Designer", "Asisten Praktikum"]
SENDER_NAMES = ["Andi Contoh", "Budi Dummy", "Citra Sampel", "Dewi Uji", "Eko Acak", "Fitri Demo"]


def main():
    with app.app_context():
        db.drop_all()
        db.create_all()

        db.session.add(User(
            email="admin@example.com",
            password_hash=generate_password_hash("dummy123456"),
            role="admin",
        ))

        db.session.add(Profile(
            full_name="Raihan Agil Maulana",
            title=rng.choice(TITLES),
            bio=(
                "Ini bio dummy acak untuk keperluan pengembangan tampilan v2. "
                "Nanti ganti dengan bio asli lewat dashboard atau langsung di database."
            ),
            avatar_url="",
            resume_url="",
            github="https://github.com/raihanagilm",
            linkedin="",
            instagram="",
            facebook="",
            twitter="",
            youtube="",
            website="",
            email="raihan.contoh@example.com",
            phone="+62 800-0000-0000",
            location=rng.choice(CITIES),
        ))

        for name, category in rng.sample(SKILL_POOL, 10):
            db.session.add(Skill(name=name, category=category, icon="code", is_visible=True))

        projects = rng.sample(PROJECT_WORDS, 8)
        for i, (first, second) in enumerate(projects):
            title = f"{first} {second}"
            db.session.add(Project(
                title=title,
                description=(
                    f"Deskripsi dummy untuk proyek {title}. Data ini acak dan hanya "
                    "dipakai untuk menguji tampilan utama v2."
                ),
                content=f"Konten detail dummy proyek {title}.",
                image_url="",
                demo_url="#",
                github_url="#",
                category=rng.choice(PROJECT_CATEGORIES),
                tags=", ".join(rng.sample(TAG_POOL, rng.randint(2, 4))),
                created_at=datetime.utcnow() - timedelta(days=rng.randint(1, 300)),
                is_visible=True,
            ))

        year = 2026
        for i in range(4):
            start = year - rng.randint(0, 2)
            db.session.add(Experience(
                company=rng.choice(COMPANIES),
                position=rng.choice(POSITIONS),
                category=rng.choice(["Kerja", "Magang", "Organisasi", "Asdos"]),
                period=f"{start} - {start + rng.randint(1, 2)}",
                description="Pengalaman dummy acak untuk pengujian tampilan. Bukan data asli.",
                order_index=i,
                is_visible=True,
            ))
            year = start - 1

        db.session.add(Education(
            institution="Universitas Contoh Indonesia",
            degree="S1",
            major="Sistem Informasi",
            period="2023 - Sekarang",
            description="Pendidikan dummy untuk pengujian tampilan.",
            type="education",
            credential_url="",
            is_visible=True,
        ))
        for i in range(3):
            db.session.add(Education(
                institution=rng.choice(["Lembaga Sertifikasi Contoh", "Platform Kursus Dummy", "Akademi Digital Sampel"]),
                degree=rng.choice(["Sertifikat Web Development", "Sertifikat UI/UX Design", "Sertifikat Database", "Sertifikat Python"]),
                major="",
                period=str(rng.randint(2023, 2026)),
                description="Sertifikat dummy acak.",
                type="certificate",
                credential_url="#",
                is_visible=True,
            ))

        for i in range(4):
            doc = Documentation(
                keterangan=f"Kegiatan contoh {i + 1} (data dummy untuk pengujian tampilan).",
                foto_utama_url=f"https://picsum.photos/seed/dokumentasi{i + 1}/1200/800",
                orientasi_utama="portrait" if i % 2 else "landscape",
                is_visible=True,
            )
            db.session.add(doc)
            db.session.flush()
            for j in range(3):
                db.session.add(DocumentationPhoto(
                    dokumentasi_id=doc.id,
                    foto_url=f"https://picsum.photos/seed/dokumentasi{i + 1}-{j + 1}/800/600",
                    keterangan=f"Foto pendukung contoh {j + 1}.",
                    orientasi="landscape",
                    urutan=j,
                ))

        for name in rng.sample(SENDER_NAMES, 5):
            db.session.add(Message(
                sender_name=name,
                sender_email=name.split()[0].lower() + "@example.com",
                subject=rng.choice(["Halo, mau bertanya", "Kerja sama proyek", "Pertanyaan portofolio", "Undangan diskusi"]),
                content="Isi pesan dummy acak untuk pengujian dashboard.",
                created_at=datetime.utcnow() - timedelta(days=rng.randint(0, 30)),
                is_read=rng.choice([True, False]),
            ))

        for _ in range(30):
            db.session.add(VisitorLog(
                ip_address=f"192.0.2.{rng.randint(1, 254)}",
                user_agent="Dummy Browser (seed lokal)",
                path=rng.choice(["/", "/", "/v2"]),
                visited_at=datetime.utcnow() - timedelta(days=rng.randint(0, 14)),
            ))

        db.session.commit()

        print("SQLite dummy siap:", os.environ["DATABASE_URL"])
        print("Profile:", Profile.query.count())
        print("Projects:", Project.query.count())
        print("Skills:", Skill.query.count())
        print("Experiences:", Experience.query.count())
        print("Educations + certificates:", Education.query.count())
        print("Messages:", Message.query.count())
        print("Visitor logs:", VisitorLog.query.count())
        print("Dokumentasi:", Documentation.query.count())
        print("Login dummy lokal: admin@example.com / dummy123456")


if __name__ == "__main__":
    main()
