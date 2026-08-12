<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffMember extends Model
{
    protected $fillable = ['organisation_id', 'email', 'phone', 'photo_path', 'status', 'published_at', 'sort_order'];

    protected $casts = ['published_at' => 'datetime'];

    public function translations()
    {
        return $this->hasMany(StaffMemberTranslation::class);
    }
}
