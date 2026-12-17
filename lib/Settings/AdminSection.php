<?php

declare(strict_types=1);

namespace OCA\RetentionNormalizeMtime\Settings;

use OCP\IURLGenerator;
use OCP\Settings\IIconSection;

class AdminSection implements IIconSection {
	public function __construct(private IURLGenerator $urlGenerator) {}

	public function getID(): string {
		return 'retention-normalize-mtime';
	}

	public function getName(): string {
		return 'Retention Normalize mtime';
	}

	public function getPriority(): int {
		return 65;
	}

	public function getIcon(): string {
		return $this->urlGenerator->imagePath('core', 'actions/history.svg');
	}
}
