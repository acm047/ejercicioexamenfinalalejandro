<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $table = 'students';

    /**
     * Clave compuesta (module_id, teacher_id). No hay columna id.
     */
    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'module_id',
        'teacher_id',
        'nombre',
        'apellidos',
        'fecha_nacimiento',
        'expediente',
    ];

    public function module()
    {
        return $this->belongsTo(Module::class, 'module_id');
    }

    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }
}
