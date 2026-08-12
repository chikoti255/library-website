<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;

class PageController extends Controller
{
    public function show(string $locale, string $slug): JsonResponse
    {
        $translation = \App\Models\PageTranslation::where('locale', $locale)
            ->where('slug', $slug)
            ->with('page')
            ->firstOrFail();

        $page = $translation->page;

        if ($page->status !== 'published') {
            abort(404);
        }

        return response()->json([
            'id' => $page->id,
            'page_key' => $page->page_key,
            'featured_image_url' => $page->featured_image_path ? asset('storage/' . $page->featured_image_path) : null,
            'title' => $translation->title,
            'slug' => $translation->slug,
            'body' => $translation->body,
            'meta_title' => $translation->meta_title,
            'meta_description' => $translation->meta_description,
            'published_at' => $page->published_at,
        ]);
    }
}
