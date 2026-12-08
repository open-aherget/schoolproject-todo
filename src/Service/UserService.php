<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use InvalidArgumentException;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

readonly class UserService
{
    /**
     * Initializes the service with Doctrine persistence, user repository, and password hasher.
     */
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserRepository $userRepository,
        private UserPasswordHasherInterface $passwordHasher,
    ) {
    }

    /**
     * Creates and persists a new user with a securely hashed password.
     *
     * @param list<string> $roles
     */
    public function createUser(string $email, string $plainPassword, array $roles = ['ROLE_USER']): User
    {
        $normalizedEmail = strtolower(trim($email));

        if ($normalizedEmail === '' || filter_var($normalizedEmail, FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidArgumentException('Please provide a valid email address.');
        }

        if (trim($plainPassword) === '') {
            throw new InvalidArgumentException('Password must not be empty.');
        }

        if ($this->userRepository->findOneBy(['email' => $normalizedEmail]) !== null) {
            throw new InvalidArgumentException(sprintf('A user with email "%s" already exists.', $normalizedEmail));
        }

        $user = new User();
        $user->setEmail($normalizedEmail);
        $user->setRoles(array_values(array_unique($roles)));
        $user->setPassword($this->passwordHasher->hashPassword($user, $plainPassword));

        $this->entityManager->persist($user);
        $this->entityManager->flush();

        return $user;
    }
}
