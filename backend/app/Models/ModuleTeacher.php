<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModuleTeacher extends Model
{
    use HasFactory;

    protected $table = 'module_teacher';

    public $timestamps = false;

    protected $fillable = [
        'module_id',
        'teacher_id',
    ];

    /**
     * Módulo de la relación.
     */
    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class);
    }

    /**
     * Docente de la relación.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }
}
