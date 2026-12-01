<?php

namespace App\Http\Controllers;

use App\Models\ModuleTeacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ModuleTeacherController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            ModuleTeacher::with('module', 'teacher')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'module_id' => ['required', 'integer', 'exists:modules,id'],
            'teacher_id' => ['required', 'integer', 'exists:teachers,id'],
        ]);

        $existe = ModuleTeacher::where('module_id', $data['module_id'])
            ->where('teacher_id', $data['teacher_id'])
            ->exists();

        if ($existe) {
            throw ValidationException::withMessages([
                'teacher_id' => 'Ese docente ya está asignado a este módulo.',
            ]);
        }

        $moduleTeacher = ModuleTeacher::create($data);

        return response()->json($moduleTeacher->load('module', 'teacher'), 201);
    }

    public function destroy(ModuleTeacher $moduleTeacher): JsonResponse
    {
        $moduleTeacher->delete();

        return response()->json([
            'message' => 'Asignación eliminada correctamente.',
        ]);
    }
}
