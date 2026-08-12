<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resource_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
            $table->string('icon')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('resource_category_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resource_category_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('name');
            $table->text('description')->nullable();
            $table->boolean('is_complete')->default(false);
            $table->timestamps();

            $table->unique(['resource_category_id', 'locale']);
        });

        Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('resource_category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('resource_type'); // opac|ebook|journal|database|repository|document|past_paper|archive|portal
            $table->string('url')->nullable();
            $table->string('status')->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->string('thumbnail_path')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('resource_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resource_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->boolean('is_complete')->default(false);
            $table->timestamps();

            $table->unique(['resource_id', 'locale']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resource_translations');
        Schema::dropIfExists('resources');
        Schema::dropIfExists('resource_category_translations');
        Schema::dropIfExists('resource_categories');
    }
};
