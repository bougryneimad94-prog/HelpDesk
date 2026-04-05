<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $fillable = [
        'requester_id', 'category_id', 'priority_id', 'title', 
        'description', 'status', 'resolved_at', 'closed_at'
    ];

    public function requester()
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function priority()
    {
        return $this->belongsTo(Priority::class);
    }

    public function messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    public function assignees()
    {
        return $this->belongsToMany(User::class, 'ticket_assignees', 'ticket_id', 'user_id')
                    ->withPivot('assigned_by');
    }

    public function attachments()
    {
        return $this->hasMany(Attachment::class);
    }
}
