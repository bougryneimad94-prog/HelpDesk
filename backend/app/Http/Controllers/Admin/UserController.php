<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index()
    {
        return User::with('category')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            'role' => ['required', Rule::in(['requester', 'agent', 'admin'])],
            'category_id' => 'nullable|exists:categories,id',
            'active' => 'boolean'
        ]);
        $data['password'] = Hash::make($data['password']);
        return User::create($data);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|string|max:100',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'password' => 'sometimes|min:6',
            'role' => ['sometimes', Rule::in(['requester', 'agent', 'admin'])],
            'category_id' => 'nullable|exists:categories,id',
            'active' => 'boolean'
        ]);
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }
        $user->update($data);
        return $user;
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);

        try {
            \DB::transaction(function () use ($user) {
                // Delete tickets created by this user (this will cascade DB-level to their messages/assignees)
                foreach ($user->tickets as $ticket) {
                    $ticket->delete();
                }

                // Delete their messages on OTHER people's tickets
                foreach ($user->messages as $msg) {
                    $msg->delete();
                }

                // Delete their assignments
                $user->assignments()->delete();

                // Nullify assigned_by
                \DB::table('ticket_assignees')->where('assigned_by', $user->id)->update(['assigned_by' => null]);

                $user->delete();
            });

            return response()->json(['message' => 'Utilisateur supprimé avec succès.']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de la suppression de l\'utilisateur.'], 500);
        }
    }
}
