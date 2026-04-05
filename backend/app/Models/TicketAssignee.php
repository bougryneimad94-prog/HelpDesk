<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketAssignee extends Model
{
    public $timestamps = false;

    protected $fillable = ['ticket_id', 'user_id', 'assigned_by', 'unassigned_at'];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function assignedBy()
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }
}
