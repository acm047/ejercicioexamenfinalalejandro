<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'nombre',
        'apellido',
        'telefono',
        'cedula',
        'imagen_url',
        'imagen_public_id',
    ];

    public function modules()
    {
        return $this->belongsToMany(
            Module::class,
            'module_teacher',
            'teacher_id',
            'module_id'
        );
    }
}