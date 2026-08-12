<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * The application boots and serves its health endpoint.
     *
     * This deliberately does not probe '/'. bootstrap/app.php registers only
     * the api, console and health routes — routes/web.php is never loaded — so
     * '/' returns 404 by design in this API-only application.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/up');

        $response->assertStatus(200);
    }
}
