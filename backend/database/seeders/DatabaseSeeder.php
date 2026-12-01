<?php

namespace Database\Seeders;

use App\Models\Module;
use App\Models\ModuleTeacher;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Datos de ejemplo para probar la aplicación.
     */
    public function run(): void
    {
        $ana = Teacher::create([
            'nombre' => 'Ana',
            'apellido' => 'Torres',
            'telefono' => '809-555-0101',
            'cedula' => '001-0101010-1',
        ]);

        $luis = Teacher::create([
            'nombre' => 'Luis',
            'apellido' => 'Ramírez',
            'telefono' => '809-555-0102',
            'cedula' => '001-0202020-2',
        ]);

        $marta = Teacher::create([
            'nombre' => 'Marta',
            'apellido' => 'Gómez',
            'telefono' => '809-555-0103',
            'cedula' => '001-0303030-3',
        ]);

        $pedro = Teacher::create([
            'nombre' => 'Pedro',
            'apellido' => 'Sánchez',
            'telefono' => '809-555-0104',
            'cedula' => '001-0404040-4',
        ]);

        $web = Module::create([
            'codigo' => 'DW-101',
            'nombre' => 'Desarrollo Web',
        ]);

        $datos = Module::create([
            'codigo' => 'BD-201',
            'nombre' => 'Bases de Datos',
        ]);

        $programacion = Module::create([
            'codigo' => 'PR-301',
            'nombre' => 'Programación',
        ]);

        // Relación Docente - Módulo
        ModuleTeacher::create(['module_id' => $web->id, 'teacher_id' => $ana->id]);
        ModuleTeacher::create(['module_id' => $web->id, 'teacher_id' => $marta->id]);
        ModuleTeacher::create(['module_id' => $datos->id, 'teacher_id' => $luis->id]);
        ModuleTeacher::create(['module_id' => $datos->id, 'teacher_id' => $ana->id]);
        ModuleTeacher::create(['module_id' => $programacion->id, 'teacher_id' => $pedro->id]);

        // Estudiantes (module_id + teacher_id no puede repetirse)
        Student::create([
            'module_id' => $web->id,
            'teacher_id' => $ana->id,
            'nombre' => 'Carlos',
            'apellidos' => 'Pérez Díaz',
            'fecha_nacimiento' => '2004-03-12',
            'expediente' => 'EXP-2026-001',
        ]);

        Student::create([
            'module_id' => $web->id,
            'teacher_id' => $marta->id,
            'nombre' => 'Lucía',
            'apellidos' => 'Fernández Gil',
            'fecha_nacimiento' => '2003-07-25',
            'expediente' => 'EXP-2026-002',
        ]);

        Student::create([
            'module_id' => $datos->id,
            'teacher_id' => $luis->id,
            'nombre' => 'Javier',
            'apellidos' => 'Moreno Castro',
            'fecha_nacimiento' => '2005-01-09',
            'expediente' => 'EXP-2026-003',
        ]);

        Student::create([
            'module_id' => $datos->id,
            'teacher_id' => $ana->id,
            'nombre' => 'Elena',
            'apellidos' => 'Navarro Ortiz',
            'fecha_nacimiento' => '2004-11-30',
            'expediente' => 'EXP-2026-004',
        ]);

        Student::create([
            'module_id' => $programacion->id,
            'teacher_id' => $pedro->id,
            'nombre' => 'Diego',
            'apellidos' => 'Romero Luna',
            'fecha_nacimiento' => '2003-05-18',
            'expediente' => 'EXP-2026-005',
        ]);
    }
}
