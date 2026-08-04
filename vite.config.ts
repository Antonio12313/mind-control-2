import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    // Lets the dev server be reached from other devices on the LAN (e.g. a
    // phone) instead of only from the Docker host itself: set
    // VITE_DEV_SERVER_HOST in .env to the host machine's LAN IP. Without
    // it, Vite still binds to 0.0.0.0 (works inside Sail/Docker) but writes
    // asset URLs against "localhost", which only resolves on the machine
    // making the request — useless from another device.
    const devServerHost = env.VITE_DEV_SERVER_HOST;

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.tsx'],
                refresh: true,
                fonts: [
                    bunny('Instrument Sans', {
                        weights: [400, 500, 600],
                    }),
                ],
            }),
            inertia(),
            react({
                babel: {
                    plugins: ['babel-plugin-react-compiler'],
                },
            }),
            tailwindcss(),
            wayfinder({
                formVariants: true,
            }),
        ],
        server: {
            host: '0.0.0.0',
            // Setting `origin` below makes Vite pin CORS to that same
            // origin instead of reflecting the request's actual Origin —
            // but the app itself is served from a different port (Laravel,
            // not Vite), so that pin rejects it. Force reflection back on.
            cors: true,
            ...(devServerHost && {
                origin: `http://${devServerHost}:${env.VITE_PORT ?? 5173}`,
                hmr: { host: devServerHost },
            }),
        },
    };
});
