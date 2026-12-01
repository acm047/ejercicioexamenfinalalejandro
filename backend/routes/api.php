<?php

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\ModuleTeacherController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\TeacherController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Sistema de gestión académica. Todas las rutas devuelven JSON.
|
| Tablas: teachers, students, modules, module_teacher
| La tabla students usa una clave primaria compuesta:
| (module_id, teacher_id).
|
*/

// Docentes (CRUD)
Route::apiResource('teachers', TeacherController::class);
Route::post('teachers/{teacher}/image', [TeacherController::class, 'uploadImage']);

// Módulos (CRUD)
Route::apiResource('modules', ModuleController::class);

// Estudiantes (clave compuesta module_id + teacher_id)
Route::get('students', [StudentController::class, 'index']);
Route::post('students', [StudentController::class, 'store']);
Route::get('students/{module_id}/{teacher_id}', [StudentController::class, 'show']);
Route::put('students/{module_id}/{teacher_id}', [StudentController::class, 'update']);
Route::delete('students/{module_id}/{teacher_id}', [StudentController::class, 'destroy']);

// Relación Docente - Módulo (tabla module_teacher)
Route::get('module-teachers', [ModuleTeacherController::class, 'index']);
Route::post('module-teachers', [ModuleTeacherController::class, 'store']);
Route::delete('module-teachers/{moduleTeacher}', [ModuleTeacherController::class, 'destroy']);
