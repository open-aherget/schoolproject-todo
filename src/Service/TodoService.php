<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Todo;
use App\Repository\TodoListRepository;
use App\Repository\TodoRepository;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;

readonly class TodoService
{
    /**
     * Initializes the service with Doctrine entity manager and repositories.
     */
    public function __construct(
        private EntityManagerInterface $entityManager,
        private TodoRepository $todoRepository,
        private TodoListRepository $todoListRepository,
    ) {
    }

    /**
     * Retrieves all todo items in ascending order.
     *
     * @return list<Todo>
     */
    public function getAllTodos(): array
    {
        return $this->todoRepository->findAllOrdered();
    }

    /**
     * Creates and persists a new todo item assigned to an existing todo list.
     */
    public function createTodo(string $title, int $todoListId): ?Todo
    {
        $todoList = $this->todoListRepository->find($todoListId);

        if ($todoList === null) {
            return null;
        }

        $todo = new Todo();
        $todo->setTask(trim($title));
        $todo->setIsDone(false);
        $todo->setCreatedAt(new DateTimeImmutable());
        $todo->setTodolist($todoList);

        $this->entityManager->persist($todo);
        $this->entityManager->flush();

        return $todo;
    }

    /**
     * Updates the completion status of an existing todo item.
     */
    public function updateTodoStatus(int $id, bool $isDone): ?Todo
    {
        $todo = $this->todoRepository->find($id);

        if ($todo === null) {
            return null;
        }

        $todo->setIsDone($isDone);
        $this->entityManager->flush();

        return $todo;
    }

    /**
     * Permanently removes an existing todo item from the database.
     */
    public function deleteTodo(int $id): bool
    {
        $todo = $this->todoRepository->find($id);

        if ($todo === null) {
            return false;
        }

        $this->entityManager->remove($todo);
        $this->entityManager->flush();

        return true;
    }
}
