<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BranchTranslation extends Model
{
    protected $fillable = ['branch_id', 'locale', 'name', 'address', 'description', 'meta_title', 'meta_description', 'is_complete'];

    protected $casts = ['is_complete' => 'boolean'];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }
}
