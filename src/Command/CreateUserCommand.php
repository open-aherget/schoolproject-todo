<?php

declare(strict_types=1);

namespace App\Command;

use App\Service\UserService;
use InvalidArgumentException;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:user:create',
    description: 'Creates a new application user with a securely hashed password.',
)]
class CreateUserCommand extends Command
{
    /**
     * Initializes the command with the user business service.
     */
    public function __construct(
        private readonly UserService $userService,
    ) {
        parent::__construct();
    }

    /**
     * Defines the CLI arguments for creating a user.
     */
    protected function configure(): void
    {
        $this->addArgument('email', InputArgument::REQUIRED, 'Email address of the new user');
    }

    /**
     * Prompts for a hidden password and delegates user creation to the user service.
     */
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $email = (string) $input->getArgument('email');
        $plainPassword = $io->askHidden('Password');

        if (!is_string($plainPassword) || trim($plainPassword) === '') {
            $io->error('Password must not be empty.');

            return Command::FAILURE;
        }

        try {
            $user = $this->userService->createUser($email, $plainPassword);
        } catch (InvalidArgumentException $exception) {
            $io->error($exception->getMessage());

            return Command::FAILURE;
        }

        $io->success(sprintf('User "%s" (ID: %d) created.', $user->getUserIdentifier(), (int) $user->getId()));

        return Command::SUCCESS;
    }
}
