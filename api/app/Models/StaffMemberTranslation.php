<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffMemberTranslation extends Model
{
    protected $fillable = ['staff_member_id', 'locale', 'name', 'job_title', 'department', 'bio', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function staffMember()
    {
        return $this->belongsTo(StaffMember::class);
    }
}
