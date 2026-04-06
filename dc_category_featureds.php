<?php

if (!defined('_PS_VERSION_')) {
    exit;
}

use Symfony\Component\Form\Extension\Core\Type\HiddenType;

class Dc_Category_Featureds extends Module
{
    private const TABLE_FEATURED = 'dc_category_featured';
    private const TABLE_FEATURED_ITEM = 'dc_category_featured_item';
    private const TABLE_FEATURED_STYLE = 'dc_category_featured_style';

    public function __construct()
    {
        $this->name = 'dc_category_featureds';
        $this->tab = 'administration';
        $this->version = '1.0.0';
        $this->author = 'DC';
        $this->need_instance = 0;
        $this->bootstrap = true;

        parent::__construct();

        $this->displayName = $this->trans('DC Categories Featureds', [], 'Modules.DcCategoryFeatureds.Admin');
        $this->description = $this->trans('Featured content blocks in category page.', [], 'Modules.DcCategoryFeatureds.Admin');
        $this->ps_versions_compliancy = ['min' => '9.0.0', 'max' => _PS_VERSION_];
    }

    public function install()
    {
        return parent::install()
            && $this->installDb()
            && $this->registerHook('actionCategoryFormBuilderModifier')
            && $this->registerHook('actionAfterCreateCategoryFormHandler')
            && $this->registerHook('actionAfterUpdateCategoryFormHandler')
            && $this->registerHook('actionObjectCategoryDeleteAfter')
            && $this->registerHook('actionAdminControllerSetMedia')
            && $this->registerHook('header')
            && $this->registerHook('displayFooterCategory')
            && $this->registerHook('displayCategoryFooter');
    }

    public function uninstall()
    {
        return $this->uninstallDb() && parent::uninstall();
    }

    public function hookActionAdminControllerSetMedia(array $params)
    {
        if (Tools::getValue('controller') !== 'AdminCategories') {
            return;
        }

        $this->context->controller->addJS($this->_path . 'views/js/admin/category-featureds.js');
        $this->context->controller->addCSS($this->_path . 'views/css/admin/category-featureds.css');

        $idCategory = (int) Tools::getValue('id_category');
        Media::addJsDef([
            'dcCategoryFeaturedsInitialData' => $this->loadCategoryFeaturedsData($idCategory),
        ]);
    }

    public function hookHeader(array $params)
    {
        if ($this->context->controller->php_self !== 'category') {
            return;
        }

        $this->context->controller->registerStylesheet(
            'module-dc-category-featureds-bs4util',
            'assets/css/bs4_6_utilities.css',
            ['media' => 'all', 'priority' => 140]
        );
        $this->context->controller->registerStylesheet(
            'module-dc-category-featureds-front',
            'modules/' . $this->name . '/views/css/front/category-featureds.css',
            ['media' => 'all', 'priority' => 150]
        );
    }

    public function hookDisplayFooterCategory(array $params)
    {
        return $this->renderCategoryFeaturedsBlock();
    }

    public function hookDisplayCategoryFooter(array $params)
    {
        return $this->renderCategoryFeaturedsBlock();
    }

    private function renderCategoryFeaturedsBlock()
    {
        $idCategory = (int) Tools::getValue('id_category');
        if ($idCategory <= 0 && isset($this->context->controller->category->id)) {
            $idCategory = (int) $this->context->controller->category->id;
        }
        if ($idCategory <= 0) {
            return '';
        }

        $data = $this->loadCategoryFeaturedsData($idCategory);
        if (empty($data['items'])) {
            return '';
        }

        $appearance = $data['appearance'];
        $columns = isset($appearance['columns']) ? (int) $appearance['columns'] : 2;
        if ($columns < 1 || $columns > 4) {
            $columns = 2;
        }
        $colClassMap = [
            1 => 'col-md-12',
            2 => 'col-md-6',
            3 => 'col-md-4',
            4 => 'col-md-3',
        ];
        $this->context->smarty->assign([
            'dc_featureds_intro' => $data['intro'],
            'dc_featureds_items' => $data['items'],
            'dc_featureds_appearance' => $appearance,
            'dc_featured_col_class' => $colClassMap[$columns],
        ]);

        return $this->fetch('module:' . $this->name . '/views/templates/hook/category-featureds.tpl');
    }

    public function hookActionCategoryFormBuilderModifier(array $params)
    {
        if (!isset($params['form_builder'])) {
            return;
        }

        $idCategory = isset($params['id']) ? (int) $params['id'] : 0;
        $payload = json_encode($this->loadCategoryFeaturedsData($idCategory));
        if (!is_string($payload)) {
            $payload = '{}';
        }

        $params['form_builder']->add('dc_category_featureds_payload', HiddenType::class, [
            'required' => false,
            'empty_data' => '{}',
            'data' => $payload,
            'attr' => ['class' => 'dc-category-featureds-payload'],
        ]);
    }

    public function hookActionAfterCreateCategoryFormHandler(array $params)
    {
        $this->persistCategoryFeaturedsData($params);
    }

    public function hookActionAfterUpdateCategoryFormHandler(array $params)
    {
        $this->persistCategoryFeaturedsData($params);
    }

    public function hookActionObjectCategoryDeleteAfter(array $params)
    {
        if (!isset($params['object']) || !Validate::isLoadedObject($params['object'])) {
            return;
        }

        $idCategory = (int) $params['object']->id;
        Db::getInstance()->delete(self::TABLE_FEATURED_ITEM, 'id_category = ' . $idCategory);
        Db::getInstance()->delete(self::TABLE_FEATURED_STYLE, 'id_category = ' . $idCategory);
        Db::getInstance()->delete(self::TABLE_FEATURED, 'id_category = ' . $idCategory);
    }

    private function persistCategoryFeaturedsData(array $params)
    {
        if (!isset($params['id']) || !isset($params['form_data']['dc_category_featureds_payload'])) {
            return;
        }

        $idCategory = (int) $params['id'];
        $raw = json_decode((string) $params['form_data']['dc_category_featureds_payload'], true);
        if (!is_array($raw)) {
            $raw = $this->getDefaultData();
        }

        $intro = isset($raw['intro']) && is_array($raw['intro']) ? $raw['intro'] : [];
        $title = isset($intro['title']) ? (string) $intro['title'] : '';
        $description = isset($intro['description']) ? (string) $intro['description'] : '';
        $headingLevel = isset($intro['heading_level']) ? (string) $intro['heading_level'] : 'h2';
        if (!in_array($headingLevel, ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'], true)) {
            $headingLevel = 'h2';
        }

        $rowExists = (bool) Db::getInstance()->getValue(
            'SELECT id_dc_category_featured FROM `' . _DB_PREFIX_ . self::TABLE_FEATURED . '` WHERE id_category = ' . $idCategory
        );
        $mainRow = [
            'id_category' => $idCategory,
            'section_title' => pSQL($title, true),
            'section_description' => pSQL($description, true),
            'heading_level' => pSQL($headingLevel),
            'date_upd' => date('Y-m-d H:i:s'),
        ];
        if ($rowExists) {
            Db::getInstance()->update(self::TABLE_FEATURED, $mainRow, 'id_category = ' . $idCategory);
        } else {
            $mainRow['date_add'] = date('Y-m-d H:i:s');
            Db::getInstance()->insert(self::TABLE_FEATURED, $mainRow);
        }

        Db::getInstance()->delete(self::TABLE_FEATURED_ITEM, 'id_category = ' . $idCategory);
        $items = isset($raw['items']) && is_array($raw['items']) ? $raw['items'] : [];
        $position = 0;
        foreach ($items as $item) {
            $boxTitle = isset($item['title']) ? trim((string) $item['title']) : '';
            $boxContent = isset($item['content']) ? trim((string) $item['content']) : '';
            if ($boxTitle === '' && $boxContent === '') {
                continue;
            }
            Db::getInstance()->insert(self::TABLE_FEATURED_ITEM, [
                'id_category' => $idCategory,
                'title' => pSQL($boxTitle, true),
                'content' => pSQL($boxContent, true),
                'position' => $position++,
            ]);
        }

        $style = isset($raw['appearance']) && is_array($raw['appearance'])
            ? $raw['appearance']
            : $this->getDefaultData()['appearance'];
        $styleJson = json_encode($style);
        if (!is_string($styleJson)) {
            $styleJson = '{}';
        }

        $styleExists = (bool) Db::getInstance()->getValue(
            'SELECT id_dc_category_featured_style FROM `' . _DB_PREFIX_ . self::TABLE_FEATURED_STYLE . '` WHERE id_category = ' . $idCategory
        );
        $styleRow = [
            'id_category' => $idCategory,
            'style_json' => pSQL($styleJson, true),
            'date_upd' => date('Y-m-d H:i:s'),
        ];
        if ($styleExists) {
            Db::getInstance()->update(self::TABLE_FEATURED_STYLE, $styleRow, 'id_category = ' . $idCategory);
        } else {
            $styleRow['date_add'] = date('Y-m-d H:i:s');
            Db::getInstance()->insert(self::TABLE_FEATURED_STYLE, $styleRow);
        }
    }

    private function loadCategoryFeaturedsData($idCategory)
    {
        $defaults = $this->getDefaultData();
        if ($idCategory <= 0) {
            return $defaults;
        }

        $main = Db::getInstance()->getRow(
            'SELECT section_title, section_description, heading_level
            FROM `' . _DB_PREFIX_ . self::TABLE_FEATURED . '`
            WHERE id_category = ' . (int) $idCategory
        );
        if (is_array($main)) {
            $defaults['intro']['title'] = isset($main['section_title']) ? (string) $main['section_title'] : '';
            $defaults['intro']['description'] = isset($main['section_description']) ? (string) $main['section_description'] : '';
            $defaults['intro']['heading_level'] = in_array($main['heading_level'], ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'], true) ? $main['heading_level'] : 'h2';
        }

        $items = Db::getInstance()->executeS(
            'SELECT title, content
            FROM `' . _DB_PREFIX_ . self::TABLE_FEATURED_ITEM . '`
            WHERE id_category = ' . (int) $idCategory . '
            ORDER BY position ASC'
        );
        if (is_array($items)) {
            $defaults['items'] = [];
            foreach ($items as $item) {
                $defaults['items'][] = [
                    'title' => isset($item['title']) ? (string) $item['title'] : '',
                    'content' => isset($item['content']) ? (string) $item['content'] : '',
                ];
            }
        }

        $styleRow = Db::getInstance()->getRow(
            'SELECT style_json
            FROM `' . _DB_PREFIX_ . self::TABLE_FEATURED_STYLE . '`
            WHERE id_category = ' . (int) $idCategory
        );
        if (is_array($styleRow) && !empty($styleRow['style_json'])) {
            $style = json_decode($styleRow['style_json'], true);
            if (is_array($style)) {
                $defaults['appearance'] = array_replace_recursive($defaults['appearance'], $style);
            }
        }

        return $defaults;
    }

    private function getDefaultData()
    {
        return [
            'intro' => [
                'title' => '',
                'description' => '',
                'heading_level' => 'h2',
            ],
            'items' => [],
            'appearance' => [
                'columns' => 2,
                'intro_title' => $this->getDefaultTypography(36, 700, '#111827'),
                'intro_description' => $this->getDefaultTypography(18, 400, '#4b5563'),
                'box_title' => $this->getDefaultTypography(20, 700, '#1f2937'),
                'box_title_hover' => $this->getDefaultTypography(20, 700, '#111827'),
                'box_content' => $this->getDefaultTypography(16, 400, '#4b5563'),
                'box_background' => '#ffffff',
                'box_border_color' => '#e5e7eb',
                'box_border_width' => 1,
                'box_border_radius' => 8,
                'badge_background' => '#111827',
                'badge_color' => '#ffffff',
            ],
        ];
    }

    private function getDefaultTypography($size, $weight, $color)
    {
        return [
            'font_size' => (int) $size,
            'font_weight' => (int) $weight,
            'color' => (string) $color,
            'center' => false,
            'uppercase' => false,
        ];
    }

    private function installDb()
    {
        $queries = [
            'CREATE TABLE IF NOT EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED . '` (
                `id_dc_category_featured` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `id_category` INT UNSIGNED NOT NULL,
                `section_title` VARCHAR(255) NULL,
                `section_description` TEXT NULL,
                `heading_level` VARCHAR(2) NOT NULL DEFAULT "h2",
                `date_add` DATETIME NOT NULL,
                `date_upd` DATETIME NOT NULL,
                PRIMARY KEY (`id_dc_category_featured`),
                UNIQUE KEY `dc_category_featured_category_unique` (`id_category`)
            ) ENGINE=' . _MYSQL_ENGINE_ . ' DEFAULT CHARSET=utf8mb4',
            'CREATE TABLE IF NOT EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED_ITEM . '` (
                `id_dc_category_featured_item` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `id_category` INT UNSIGNED NOT NULL,
                `title` VARCHAR(255) NOT NULL,
                `content` TEXT NOT NULL,
                `position` INT UNSIGNED NOT NULL DEFAULT 0,
                PRIMARY KEY (`id_dc_category_featured_item`),
                KEY `dc_category_featured_item_category` (`id_category`)
            ) ENGINE=' . _MYSQL_ENGINE_ . ' DEFAULT CHARSET=utf8mb4',
            'CREATE TABLE IF NOT EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED_STYLE . '` (
                `id_dc_category_featured_style` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `id_category` INT UNSIGNED NOT NULL,
                `style_json` LONGTEXT NOT NULL,
                `date_add` DATETIME NOT NULL,
                `date_upd` DATETIME NOT NULL,
                PRIMARY KEY (`id_dc_category_featured_style`),
                UNIQUE KEY `dc_category_featured_style_category_unique` (`id_category`)
            ) ENGINE=' . _MYSQL_ENGINE_ . ' DEFAULT CHARSET=utf8mb4',
        ];

        foreach ($queries as $query) {
            if (!Db::getInstance()->execute($query)) {
                return false;
            }
        }

        return true;
    }

    private function uninstallDb()
    {
        $queries = [
            'DROP TABLE IF EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED_STYLE . '`',
            'DROP TABLE IF EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED_ITEM . '`',
            'DROP TABLE IF EXISTS `' . _DB_PREFIX_ . self::TABLE_FEATURED . '`',
        ];

        foreach ($queries as $query) {
            if (!Db::getInstance()->execute($query)) {
                return false;
            }
        }

        return true;
    }
}
