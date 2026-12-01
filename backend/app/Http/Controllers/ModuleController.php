<?php

namespace App\Http\Controllers;

use App\Models\Module;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ModuleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Module::orderBy('codigo')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validateModule($request);

        $module = Module::create($data);

        return response()->json($module, 201);
    }

    public function show(Module $module): JsonResponse
    {
        return response()->json($module->load('teachers', 'students'));
    }

    public function update(Request $request, Module $module): JsonResponse
    {
        $data = $this->validateModule($request, $module->id);

        $module->update($data);

        return response()->json($module);
    }

    public function destroy(Module $module): JsonResponse
    {
        $module->delete();

        return response()->json([
            'message' => 'Módulo eliminado correctamente.',
        ]);
    }

    private function validateModule(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'codigo' => [
                'required',
                'string',
                'max:50',
                Rule::unique('modules', 'codigo')->ignore($ignoreId),
            ],
            'nombre' => ['required', 'string', 'max:255'],
        ]);
    }
}
