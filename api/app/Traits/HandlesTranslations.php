<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Model;

trait HandlesTranslations
{
    protected function upsertTranslations(Model $model, array $translations, string $foreignKey): void
    {
        $translationClass = get_class($model) . 'Translation';

        foreach ($translations as $locale => $fields) {
            $fields['locale'] = $locale;
            $fields[$foreignKey] = $model->id;
            $fields['is_complete'] = $this->isTranslationComplete($fields);

            $translationClass::updateOrCreate(
                [$foreignKey => $model->id, 'locale' => $locale],
                $fields,
            );
        }
    }

    protected function isTranslationComplete(array $fields): bool
    {
        $required = ['title', 'name', 'body', 'description'];

        foreach ($required as $field) {
            if (array_key_exists($field, $fields) && empty($fields[$field])) {
                return false;
            }
        }

        return true;
    }

    protected function canPublish(Model $model, string $foreignKey): bool
    {
        $translationClass = get_class($model) . 'Translation';

        $locales = ['en', 'sw'];

        foreach ($locales as $locale) {
            $t = $translationClass::where($foreignKey, $model->id)
                ->where('locale', $locale)
                ->first();

            if (! $t || ! $t->is_complete) {
                return false;
            }
        }

        return true;
    }

    protected function validStatuses(): array
    {
        return ['draft', 'ready_for_translation', 'ready_for_review', 'published', 'archived'];
    }

    protected function formatWithTranslations(Model $model): array
    {
        $data = $model->toArray();
        $data['translations'] = $model->translations->keyBy('locale');

        return $data;
    }
}
