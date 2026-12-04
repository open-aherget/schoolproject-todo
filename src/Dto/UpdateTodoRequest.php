<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

readonly class UpdateTodoRequest
{
    /**
     * Initializes the validated request payload for updating a todo item status.
     */
    public function __construct(
        #[Assert\Type(type: 'bool', message: 'Field "completed" must be a boolean.')]
        public bool $completed,
    ) {
    }
}
