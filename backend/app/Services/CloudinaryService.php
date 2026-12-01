<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use RuntimeException;

class CloudinaryService
{
    /**
     * Sube una imagen con firma generada en el servidor.
     * Devuelve la URL pública y el public_id para poder borrarla después.
     */
    public function uploadImage(UploadedFile $file, string $prefix = 'imagen'): array
    {
        [$cloud, $key, $secret] = $this->credentials();

        $timestamp = time();
        $publicId = $prefix.'_'.$timestamp.'_'.bin2hex(random_bytes(4));
        $signature = sha1("public_id=$publicId&timestamp=$timestamp".$secret);

        $url = "https://api.cloudinary.com/v1_1/$cloud/image/upload";
        $post = [
            'api_key'   => $key,
            'timestamp' => $timestamp,
            'public_id' => $publicId,
            'signature' => $signature,
            'file'      => new \CURLFile(
                $file->getRealPath(),
                $file->getMimeType() ?: 'application/octet-stream',
                $file->getClientOriginalName()
            ),
        ];

        [$status, $data] = $this->request($url, $post);

        if ($status < 200 || $status >= 300 || empty($data['secure_url'])) {
            throw new RuntimeException($data['error']['message'] ?? 'No se pudo subir la imagen a Cloudinary.');
        }

        return [
            'url' => $data['secure_url'],
            'public_id' => $data['public_id'] ?? $publicId,
        ];
    }

    /**
     * Borra una imagen de Cloudinary. Si falla, no interrumpe la operación principal.
     */
    public function deleteImage(?string $publicId): void
    {
        if (! $publicId) {
            return;
        }

        try {
            [$cloud, $key, $secret] = $this->credentials();

            $timestamp = time();
            $signature = sha1("public_id=$publicId&timestamp=$timestamp".$secret);

            $this->request(
                "https://api.cloudinary.com/v1_1/$cloud/image/destroy",
                [
                    'api_key'   => $key,
                    'public_id' => $publicId,
                    'timestamp' => $timestamp,
                    'signature' => $signature,
                ]
            );
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private function credentials(): array
    {
        $cloud = env('CLOUDINARY_CLOUD_NAME');
        $key = env('CLOUDINARY_API_KEY');
        $secret = env('CLOUDINARY_API_SECRET');

        if (! $cloud || ! $key || ! $secret) {
            throw new RuntimeException('Cloudinary no está configurado en el archivo .env del backend.');
        }

        return [$cloud, $key, $secret];
    }

    private function request(string $url, array $post): array
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $post,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 30,
        ]);

        $response = curl_exec($ch);
        $error = curl_error($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($error) {
            throw new RuntimeException('Error de red al contactar Cloudinary: '.$error);
        }

        return [$status, json_decode($response ?: '[]', true) ?: []];
    }
}
