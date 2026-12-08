<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api', name: 'api_auth_')]
class AuthController extends AbstractController
{
    /**
     * Returns the authenticated user after Symfony's json_login authenticator succeeds.
     */
    #[Route('/login', name: 'login', methods: ['POST'])]
    public function login(#[CurrentUser] ?User $user): JsonResponse
    {
        if ($user === null) {
            return $this->json(
                ['message' => 'Missing credentials.'],
                Response::HTTP_UNAUTHORIZED
            );
        }

        return $this->json($this->serializeUser($user), Response::HTTP_OK);
    }

    /**
     * Returns the currently authenticated user or 401 if no active session exists.
     */
    #[Route('/me', name: 'me', methods: ['GET'])]
    public function me(#[CurrentUser] ?User $user): JsonResponse
    {
        if ($user === null) {
            return $this->json(
                ['message' => 'Not authenticated.'],
                Response::HTTP_UNAUTHORIZED
            );
        }

        return $this->json($this->serializeUser($user), Response::HTTP_OK);
    }

    /**
     * Invalidates the current user session and returns a JSON confirmation.
     */
    #[Route('/logout', name: 'logout', methods: ['POST'])]
    public function logout(#[CurrentUser] ?User $user, Security $security): JsonResponse
    {
        if ($user !== null) {
            $security->logout(false);
        }

        return $this->json(
            ['message' => 'Logged out.'],
            Response::HTTP_OK
        );
    }

    /**
     * Maps a User entity into the JSON structure expected by the frontend client.
     *
     * @return array{id: int|null, email: string, roles: list<string>}
     */
    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->getId(),
            'email' => $user->getUserIdentifier(),
            'roles' => array_values($user->getRoles()),
        ];
    }
}
