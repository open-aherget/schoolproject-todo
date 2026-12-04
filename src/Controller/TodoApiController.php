<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\CreateTodoRequest;
use App\Dto\UpdateTodoRequest;
use App\Entity\Todo;
use App\Service\TodoService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/todos', name: 'api_todos_')]
class TodoApiController extends AbstractController
{
    /**
     * Initializes the controller with the todo business service.
     */
    public function __construct(
        private readonly TodoService $todoService,
    ) {
    }

    /**
     * Returns all todo items as a JSON list.
     */
    #[Route('', name: 'list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $todos = $this->todoService->getAllTodos();
        $payload = array_map(
            fn (Todo $todo): array => $this->serializeTodo($todo),
            $todos
        );

        return $this->json($payload, Response::HTTP_OK);
    }

    /**
     * Creates a new todo item from the validated JSON payload.
     */
    #[Route('', name: 'create', methods: ['POST'])]
    public function create(#[MapRequestPayload(acceptFormat: 'json')] CreateTodoRequest $request): JsonResponse
    {
        $todo = $this->todoService->createTodo($request->title, $request->todoListId);

        if ($todo === null) {
            return $this->json(
                ['message' => 'Todo list not found.'],
                Response::HTTP_NOT_FOUND
            );
        }

        return $this->json(
            $this->serializeTodo($todo),
            Response::HTTP_CREATED
        );
    }

    /**
     * Updates the completion status of an existing todo item from the validated JSON payload.
     */
    #[Route('/{id}', name: 'update_status', requirements: ['id' => '\d+'], methods: ['PATCH'])]
    public function updateStatus(int $id, #[MapRequestPayload(acceptFormat: 'json')] UpdateTodoRequest $request): JsonResponse
    {
        $todo = $this->todoService->updateTodoStatus($id, $request->completed);

        if ($todo === null) {
            return $this->json(
                ['message' => 'Todo item not found.'],
                Response::HTTP_NOT_FOUND
            );
        }

        return $this->json(
            $this->serializeTodo($todo),
            Response::HTTP_OK
        );
    }

    /**
     * Permanently deletes an existing todo item.
     */
    #[Route('/{id}', name: 'delete', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $deleted = $this->todoService->deleteTodo($id);

        if (!$deleted) {
            return $this->json(
                ['message' => 'Todo item not found.'],
                Response::HTTP_NOT_FOUND
            );
        }

        return $this->json(
            ['message' => 'Todo item deleted.'],
            Response::HTTP_OK
        );
    }

    /**
     * Maps a Todo entity into the JSON structure expected by the frontend client.
     *
     * @return array{id: int|null, title: string, completed: bool}
     */
    private function serializeTodo(Todo $todo): array
    {
        return [
            'id' => $todo->getId(),
            'title' => (string) $todo->getTask(),
            'completed' => (bool) $todo->isDone(),
        ];
    }
}
