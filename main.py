from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import mysql.connector

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="srs_db"
    )

# Models
class Student(BaseModel):
    first_name: str
    last_name: str
    course: str
    section: str

class StudentResponse(Student):
    id: int

# Create table if not exists
def create_table():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INT AUTO_INCREMENT PRIMARY KEY,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            course VARCHAR(10) NOT NULL,
            section VARCHAR(10) NOT NULL
        )
    """)
    conn.commit()
    cursor.close()
    conn.close()

create_table()

# Routes

@app.post("/students/", response_model=StudentResponse)
def create_student(student: Student):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO students (first_name, last_name, course, section) VALUES (%s, %s, %s, %s)",
            (student.first_name, student.last_name, student.course, student.section)
        )
        conn.commit()
        student_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return {"id": student_id, **student.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add student: {e}")

@app.get("/students/", response_model=List[StudentResponse])
def read_students():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, first_name, last_name, course, section FROM students")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return [
        {"id": row[0], "first_name": row[1], "last_name": row[2], "course": row[3], "section": row[4]}
        for row in rows
    ]

@app.get("/students/{student_id}", response_model=StudentResponse)
def read_student(student_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, first_name, last_name, course, section FROM students WHERE id=%s",
        (student_id,)
    )
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"id": row[0], "first_name": row[1], "last_name": row[2], "course": row[3], "section": row[4]}

@app.put("/students/{student_id}", response_model=StudentResponse)
def update_student(student_id: int, student: Student):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE students SET first_name=%s, last_name=%s, course=%s, section=%s WHERE id=%s",
            (student.first_name, student.last_name, student.course, student.section, student_id)
        )
        conn.commit()
        cursor.close()
        conn.close()
        return {"id": student_id, **student.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update student: {e}")

@app.delete("/students/{student_id}")
def delete_student(student_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM students WHERE id=%s", (student_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": f"Student with id {student_id} deleted successfully!"}

@app.get("/")
def root():
    return {"message": "Student Record System API is running!"}
