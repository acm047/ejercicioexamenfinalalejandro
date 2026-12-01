<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StudentController extends Controller
{
    public function index()
    {
        return response()->json(
            Student::with(['module', 'teacher'])->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'module_id' => 'required|integer|exists:modules,id',
            'teacher_id' => 'required|integer|exists:teachers,id',
            'nombre' => 'required',
            'apellidos' => 'required',
            'fecha_nacimiento' => 'required|date',
            'expediente' => 'required|unique:students',
        ]);

        $data = [
            'module_id' => (int) $data['module_id'],
            'teacher_id' => (int) $data['teacher_id'],
            'nombre' => $data['nombre'],
            'apellidos' => $data['apellidos'],
            'fecha_nacimiento' => $data['fecha_nacimiento'],
            'expediente' => $data['expediente'],
        ];

        DB::table('students')->insert($data);

        return response()->json(
            $this->findStudent($data['module_id'], $data['teacher_id']),
            201
        );
    }

    public function show($module_id, $teacher_id)
    {
        return response()->json($this->findStudent($module_id, $teacher_id));
    }

    public function update(Request $request, $module_id, $teacher_id)
    {
        $this->findStudent($module_id, $teacher_id);

        $data = $request->validate([
            'nombre' => 'required',
            'apellidos' => 'required',
            'fecha_nacimiento' => 'required|date',
            'expediente' => 'required',
        ]);

        DB::table('students')
            ->where('module_id', $module_id)
            ->where('teacher_id', $teacher_id)
            ->update($data);

        return response()->json($this->findStudent($module_id, $teacher_id));
    }

    public function destroy($module_id, $teacher_id)
    {
        $this->findStudent($module_id, $teacher_id);

        DB::table('students')
            ->where('module_id', $module_id)
            ->where('teacher_id', $teacher_id)
            ->delete();

        return response()->json([
            'mensaje' => 'Estudiante eliminado',
        ]);
    }

    private function findStudent($module_id, $teacher_id): Student
    {
        $student = Student::with(['module', 'teacher'])
            ->where('module_id', $module_id)
            ->where('teacher_id', $teacher_id)
            ->first();

        if (! $student) {
            throw new ModelNotFoundException;
        }

        return $student;
    }
}
