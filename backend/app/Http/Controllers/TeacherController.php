<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use App\Services\CloudinaryService;
use Illuminate\Http\Request;

class TeacherController extends Controller
{
    public function index()
    {
        return response()->json(Teacher::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required',
            'apellido' => 'required',
            'telefono' => 'required',
            'cedula' => 'required|unique:teachers',
        ]);

        $teacher = Teacher::create($request->only([
            'nombre', 'apellido', 'telefono', 'cedula',
        ]));

        return response()->json($teacher, 201);
    }

    public function show($id)
    {
        return response()->json(Teacher::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $teacher = Teacher::findOrFail($id);

        $request->validate([
            'nombre' => 'required',
            'apellido' => 'required',
            'telefono' => 'required',
            'cedula' => 'required|unique:teachers,cedula,'.$id,
        ]);

        $teacher->update($request->only([
            'nombre', 'apellido', 'telefono', 'cedula',
        ]));

        return response()->json($teacher);
    }

    /**
     * Sube la foto del docente a Cloudinary y guarda la URL en la BD.
     */
    public function uploadImage(Request $request, $id, CloudinaryService $cloudinary)
    {
        $teacher = Teacher::findOrFail($id);

        $request->validate([
            'imagen' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $uploaded = $cloudinary->uploadImage(
            $request->file('imagen'),
            'docente_'.$teacher->id
        );

        $anterior = $teacher->imagen_public_id;

        $teacher->update([
            'imagen_url' => $uploaded['url'],
            'imagen_public_id' => $uploaded['public_id'],
        ]);

        if ($anterior && $anterior !== $uploaded['public_id']) {
            $cloudinary->deleteImage($anterior);
        }

        return response()->json($teacher);
    }

    public function destroy($id, CloudinaryService $cloudinary)
    {
        $teacher = Teacher::findOrFail($id);

        $cloudinary->deleteImage($teacher->imagen_public_id);

        $teacher->delete();

        return response()->json([
            'mensaje' => 'Profesor eliminado',
        ]);
    }
}
