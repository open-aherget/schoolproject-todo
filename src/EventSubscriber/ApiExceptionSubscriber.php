<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\Validator\ConstraintViolationListInterface;
use Symfony\Component\Validator\Exception\ValidationFailedException;

class ApiExceptionSubscriber implements EventSubscriberInterface
{
    /**
     * Registers this subscriber for Symfony kernel exception events.
     *
     * @return array<string, string>
     */
    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::EXCEPTION => 'onKernelException',
        ];
    }

    /**
     * Converts API HTTP and validation exceptions into a consistent JSON error response.
     */
    public function onKernelException(ExceptionEvent $event): void
    {
        if (!str_starts_with($event->getRequest()->getPathInfo(), '/api/')) {
            return;
        }

        $exception = $event->getThrowable();

        if (!$exception instanceof HttpExceptionInterface) {
            return;
        }

        $statusCode = $exception->getStatusCode();
        $headers = $exception->getHeaders();
        $previous = $exception->getPrevious();

        if ($previous instanceof ValidationFailedException) {
            $payload = $this->buildValidationErrorPayload($previous->getViolations());
            $event->setResponse(new JsonResponse($payload, $statusCode, $headers));

            return;
        }

        $message = $exception->getMessage() !== ''
            ? $exception->getMessage()
            : (Response::$statusTexts[$statusCode] ?? 'Request error.');

        $event->setResponse(
            new JsonResponse(['message' => $message], $statusCode, $headers)
        );
    }

    /**
     * Formats constraint violations into a summary message and field-grouped error map.
     *
     * @return array{message: string, errors: array<string, list<string>>}
     */
    private function buildValidationErrorPayload(ConstraintViolationListInterface $violations): array
    {
        $errors = [];
        $firstMessage = null;

        foreach ($violations as $violation) {
            $field = $violation->getPropertyPath() !== '' ? $violation->getPropertyPath() : 'payload';
            $message = (string) $violation->getMessage();
            $errors[$field][] = $message;
            $firstMessage ??= $message;
        }

        return [
            'message' => $firstMessage ?? 'Validation failed.',
            'errors' => $errors,
        ];
    }
}
