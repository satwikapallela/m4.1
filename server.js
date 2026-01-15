import express from "express";
import fs from "fs";

const app = express();
const PORT = 3000;

app.use(express.json());

const readData = () => {
  return JSON.parse(fs.readFileSync("db.json", "utf-8"));
};

const writeData = (data) => {
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
};

app.get("/students", (req, res) => {
  const data = readData();
  res.status(200).json(data.students);
});

app.post("/students", (req, res) => {
  const { name, course, year } = req.body;

  if (!name || !course || !year) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const data = readData();

  const newStudent = {
    id: data.students.length
      ? data.students[data.students.length - 1].id + 1
      : 1,
    name,
    course,
    year
  };

  data.students.push(newStudent);
  writeData(data);

  res.status(201).json({
    message: "Student added successfully",
    student: newStudent
  });
});

app.put("/students", (req, res) => {
  const { id, name, course, year } = req.body;

  const data = readData();
  const index = data.students.findIndex(s => s.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  if (name) data.students[index].name = name;
  if (course) data.students[index].course = course;
  if (year) data.students[index].year = year;

  writeData(data);

  res.status(200).json({
    message: "Student updated successfully",
    student: data.students[index]
  });
});

app.delete("/students/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const data = readData();

  const filteredStudents = data.students.filter(s => s.id !== id);

  if (filteredStudents.length === data.students.length) {
    return res.status(404).json({ message: "Student not found" });
  }

  data.students = filteredStudents;
  writeData(data);

  res.status(200).json({ message: "Student deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
