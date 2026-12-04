<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

readonly class CreateTodoRequest
{
    /**
     * Initializes the validated request payload for creating a new todo item.
     */
    public function __construct(
        #[Assert\NotBlank(message: 'Title must not be empty.', normalizer: 'trim')]
        #[Assert\Length(
            max: 255,
            normalizer: 'trim',
            maxMessage: 'Title must not exceed {{ limit }} characters.',
        )]
        public string $title,

        #[Assert\Positive(message: 'Field "todoListId" must be a positive integer.')]
        public int $todoListId,
    ) {
    }
}
