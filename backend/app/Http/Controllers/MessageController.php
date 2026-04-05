<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\Attachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class MessageController extends Controller
{
    public function index($ticketId)
    {
        $user   = Auth::user();
        $ticket = Ticket::findOrFail($ticketId);

        if ($user->role === 'requester' && $ticket->requester_id !== $user->id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        return $ticket->messages()->with(['author', 'attachments'])->get();
    }

    public function store(Request $request, $ticketId)
    {
        $user   = Auth::user();
        $ticket = Ticket::findOrFail($ticketId);

        if ($user->role === 'requester' && $ticket->requester_id !== $user->id) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        if ($ticket->status === 'closed' && $user->role !== 'admin') {
            return response()->json(['message' => "Ce ticket est clôturé et n'accepte plus de messages."], 403);
        }

        $request->validate([
            'body'           => 'nullable|string',
            'attachments.*'  => 'sometimes|file|max:5120',
        ]);

        if (!$request->body && !$request->hasFile('attachments')) {
            return response()->json(['message' => 'Le message ne peut pas être vide.'], 422);
        }

        $message = TicketMessage::create([
            'ticket_id' => $ticket->id,
            'author_id' => $user->id,
            'body'      => $request->body ?? '',
            'type'      => 'message',
        ]);

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('attachments', 'public');
                Attachment::create([
                    'ticket_id'     => $ticket->id,
                    'message_id'    => $message->id,
                    'path'          => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'mime'          => $file->getMimeType(),
                    'size'          => $file->getSize(),
                ]);
            }
        }

        return response()->json($message->load(['author', 'attachments']), 201);
    }
}
