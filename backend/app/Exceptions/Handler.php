<?php

namespace App\Exceptions;

use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });

        // Recurso no encontrado o ruta de la API inexistente.
        $this->renderable(function (NotFoundHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                $missingResource = $e->getPrevious() instanceof ModelNotFoundException;

                return response()->json([
                    'message' => $missingResource
                        ? 'El recurso solicitado no existe.'
                        : 'La ruta solicitada no existe.',
                ], 404);
            }
        });

        // Errores inesperados: en producción no exponer detalles.
        $this->renderable(function (Throwable $e, Request $request) {
            if ($request->is('api/*') && ! config('app.debug')) {
                return response()->json([
                    'message' => 'Error interno del servidor.',
                ], 500);
            }
        });
    }
}
